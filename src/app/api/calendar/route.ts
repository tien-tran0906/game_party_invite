import { buildIcs } from "@/lib/calendar";

// Served as a real file so iPhones open it straight in the Calendar app
export async function GET() {
  return new Response(buildIcs(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="christmas-party.ics"',
    },
  });
}
