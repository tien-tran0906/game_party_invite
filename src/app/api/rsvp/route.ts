import { NextRequest, NextResponse } from "next/server";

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

    // 1. Optional Discord Webhook notification
    const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
    if (discordWebhook) {
      try {
        const isAccepted = status === "accepted";
        const discordRes = await fetch(discordWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "Christmas Party Bot",
            embeds: [
              {
                title: isAccepted
                  ? `✅ ${name} ACCEPTED the Match!`
                  : `❌ ${name} DECLINED the Match`,
                description: `**Event:** Milind & Tien's Christmas Party, LoL × GTA gaming theme (Jan 9, 5:00 PM)`,
                color: isAccepted ? 0x0ac8b9 : 0xef4444,
                fields: [
                  { name: "Guest", value: name, inline: true },
                  { name: "Gamer Tag", value: gamerTag, inline: true },
                  {
                    name: "Response",
                    value: isAccepted ? "LOCKED IN" : "DECLINED",
                    inline: true,
                  },
                  ...(cosplay ? [{ name: "Cosplay", value: cosplay, inline: true }] : []),
                  ...(hasPlusOne
                    ? [
                        {
                          name: "+1",
                          value: `${plusOneName || "Guest"} (${plusOneTag || "no tag"}) as ${plusOneCosplay || "Mystery"}`,
                        },
                      ]
                    : []),
                  ...(note ? [{ name: "Note / Main", value: note }] : []),
                ],
                timestamp,
              },
            ],
          }),
        });
        if (discordRes.ok) {
          notifiedVia.push("discord");
        } else {
          console.error(
            `[PARTY RSVP] Discord webhook failed: ${discordRes.status} ${await discordRes.text()}`
          );
        }
      } catch (err) {
        console.error("[PARTY RSVP] Discord webhook error:", err);
      }
    }

    // 2. Optional Resend Email notification
    // NOTIFY_EMAIL must match the email address that owns the Resend account unless
    // a custom sending domain has been verified there — see .env.example.
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.NOTIFY_EMAIL;
    if (resendKey && notifyEmail) {
      try {
        const isAccepted = status === "accepted";
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Christmas Party Invite <onboarding@resend.dev>",
            to: [notifyEmail],
            subject: `[Christmas Party RSVP] ${name} ${isAccepted ? "ACCEPTED" : "DECLINED"}`,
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
            `,
          }),
        });
        if (resendRes.ok) {
          notifiedVia.push("email");
        } else {
          console.error(
            `[PARTY RSVP] Resend email failed: ${resendRes.status} ${await resendRes.text()}`
          );
        }
      } catch (err) {
        console.error("[PARTY RSVP] Resend email error:", err);
      }
    } else if (resendKey || notifyEmail) {
      console.warn(
        "[PARTY RSVP] Email notification skipped: both RESEND_API_KEY and NOTIFY_EMAIL must be set."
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
