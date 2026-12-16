import { NextRequest, NextResponse } from "next/server";

interface RsvpPayload {
  name?: string;
  status?: "accepted" | "declined";
  note?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RsvpPayload;
    const name = (body.name ?? "").trim();
    const status = body.status;
    const note = (body.note ?? "").trim();

    if (!name || (status !== "accepted" && status !== "declined")) {
      return NextResponse.json(
        { error: "Please provide your name and accept or decline status." },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();
    const notifiedVia: string[] = [];

    // Always log to Vercel Runtime Logs
    console.log(
      `[PARTY RSVP] ${timestamp} | Guest: ${name} | Status: ${status.toUpperCase()} | Note: ${note || "None"}`
    );

    // 1. Optional Discord Webhook notification
    const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
    if (discordWebhook) {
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
                {
                  name: "Response",
                  value: isAccepted ? "LOCKED IN" : "DECLINED",
                  inline: true,
                },
                ...(note ? [{ name: "Note / Main", value: note }] : []),
              ],
              timestamp,
            },
          ],
        }),
      });
      if (discordRes.ok) {
        notifiedVia.push("discord");
      }
    }

    // 2. Optional Resend Email notification
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.NOTIFY_EMAIL;
    if (resendKey && notifyEmail) {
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
            <p><strong>Guest:</strong> ${name}</p>
            <p><strong>Status:</strong> ${status.toUpperCase()}</p>
            <p><strong>Note:</strong> ${note || "None"}</p>
            <p><strong>Time:</strong> ${timestamp}</p>
          `,
        }),
      });
      if (resendRes.ok) {
        notifiedVia.push("email");
      }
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
