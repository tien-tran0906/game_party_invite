import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import QRCode from "qrcode";

// Escapes user-supplied text before it's interpolated into the notification email's HTML.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface RsvpPayload {
  name?: string;
  status?: "accepted" | "declined";
  gamerTag?: string;
  cosplay?: string;
  hasPlusOne?: boolean;
  plusOneName?: string;
  plusOneTag?: string;
  plusOneCosplay?: string;
  note?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RsvpPayload;
    const name = (body.name ?? "").trim();
    const status = body.status;
    const gamerTag = (body.gamerTag ?? "").trim();
    const cosplay = (body.cosplay ?? "").trim();
    const hasPlusOne = !!body.hasPlusOne;
    const plusOneName = (body.plusOneName ?? "").trim();
    const plusOneTag = (body.plusOneTag ?? "").trim();
    const plusOneCosplay = (body.plusOneCosplay ?? "").trim();
    const note = (body.note ?? "").trim();

    if (!name || !gamerTag || (status !== "accepted" && status !== "declined")) {
      return NextResponse.json(
        { error: "Please provide your name, gamer tag, and accept or decline status." },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();
    const notifiedVia: string[] = [];
    const plusOneSummary = hasPlusOne
      ? ` | +1: ${plusOneName || "Guest"} (${plusOneTag || "no tag"}) as ${plusOneCosplay || "Mystery"}`
      : "";

    // Always log to Vercel Runtime Logs
    console.log(
      `[PARTY RSVP] ${timestamp} | Guest: ${name} (${gamerTag}) | Status: ${status.toUpperCase()} | Cosplay: ${
        cosplay || "None"
      }${plusOneSummary} | Note: ${note || "None"}`
    );

    // Email notification, sent via Gmail SMTP using an App Password.
    // GMAIL_USER is the sending Gmail account; NOTIFY_EMAIL is who receives the
    // RSVP — it can be the same address as GMAIL_USER (sending a notification
    // to yourself), or a different one. See .env.example.
    const gmailUser = process.env.GMAIL_USER;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
    const notifyEmail = process.env.NOTIFY_EMAIL;
    if (gmailUser && gmailAppPassword && notifyEmail) {
      try {
        const isAccepted = status === "accepted";

        // Same self-contained pass link the guest's own QR points to (see
        // RsvpStage's passUrl) — rebuilt here so the host's email carries a
        // scannable copy of it too, with no server-side guest list involved.
        let qrAttachment: { filename: string; content: Buffer; cid: string } | null = null;
        if (isAccepted) {
          const passUrl = `${req.nextUrl.origin}/pass?${new URLSearchParams({
            name,
            gamerTag,
            cosplay: cosplay || "Mystery Champion",
          }).toString()}`;
          const qrBuffer = await QRCode.toBuffer(passUrl, {
            width: 320,
            margin: 1,
            color: { dark: "#010a13", light: "#ffffff" },
          });
          qrAttachment = { filename: "summoner-pass-qr.png", content: qrBuffer, cid: "summoner-qr" };
        }

        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: gmailUser, pass: gmailAppPassword },
        });
        await transporter.sendMail({
          from: `New Year's Party Invite <${gmailUser}>`,
          to: notifyEmail,
          subject: `[New Year's Party RSVP] ${name} ${isAccepted ? "ACCEPTED" : "DECLINED"}`,
          html: `
            <h2>${isAccepted ? "✅ Match Accepted!" : "❌ Match Declined"}</h2>
            <p><strong>Guest:</strong> ${escapeHtml(name)}</p>
            <p><strong>Gamer Tag:</strong> ${escapeHtml(gamerTag)}</p>
            <p><strong>Status:</strong> ${status.toUpperCase()}</p>
            <p><strong>Cosplay:</strong> ${escapeHtml(cosplay) || "None"}</p>
            ${
              hasPlusOne
                ? `<p><strong>+1:</strong> ${escapeHtml(plusOneName) || "Guest"} (${
                    escapeHtml(plusOneTag) || "no tag"
                  }) as ${escapeHtml(plusOneCosplay) || "Mystery"}</p>`
                : ""
            }
            <p><strong>Note:</strong> ${escapeHtml(note) || "None"}</p>
            <p><strong>Time:</strong> ${timestamp}</p>
            ${
              qrAttachment
                ? `<p><strong>Summoner Pass QR:</strong></p>
                   <img src="cid:${qrAttachment.cid}" width="200" height="200" alt="Summoner Pass QR code for ${escapeHtml(name)}" />`
                : ""
            }
          `,
          attachments: qrAttachment ? [qrAttachment] : undefined,
        });
        notifiedVia.push("email");
      } catch (err) {
        console.error("[PARTY RSVP] Gmail SMTP email error:", err);
      }
    } else if (gmailUser || gmailAppPassword || notifyEmail) {
      console.warn(
        "[PARTY RSVP] Email notification skipped: GMAIL_USER, GMAIL_APP_PASSWORD, and NOTIFY_EMAIL must all be set."
      );
    }

    return NextResponse.json({
      ok: true,
      name,
      status,
      notifiedVia,
      timestamp,
    });
  } catch (err) {
    console.error("[PARTY RSVP ERROR]", err);
    return NextResponse.json(
      { error: "Failed to process RSVP." },
      { status: 500 }
    );
  }
}
