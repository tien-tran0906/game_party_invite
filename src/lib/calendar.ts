import { PARTY_CONFIG } from "@/lib/partyConfig";

const EVENT_TITLE = `New Year's House Party: LoL × GTA Gaming Theme (${PARTY_CONFIG.hosts})`;
const EVENT_DETAILS =
  "New Year's house party with a League of Legends + GTA gaming theme and homemade food. RSVP on the invite if you haven't.";

const start = () => new Date(PARTY_CONFIG.isoDateTime);
const end = () => new Date(start().getTime() + PARTY_CONFIG.durationHours * 60 * 60 * 1000);

// 2027-01-10T01:00:00.000Z -> 20270110T010000Z
const toUtcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const escapeIcs = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Calendar file that Apple Calendar, Outlook and most other apps can import. */
export function buildIcs(): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//New Year's House Party//Party Invite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:new-year-party-${toUtcStamp(start())}@party-invite`,
    // Fixed stamp (when the invite was made) keeps the file the same on every download
    "DTSTAMP:20261215T000000Z",
    `DTSTART:${toUtcStamp(start())}`,
    `DTEND:${toUtcStamp(end())}`,
    `SUMMARY:${escapeIcs(EVENT_TITLE)}`,
    `LOCATION:${escapeIcs(PARTY_CONFIG.location.fullAddress)}`,
    `DESCRIPTION:${escapeIcs(EVENT_DETAILS)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(EVENT_TITLE)} starts in 2 hours`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** Link that opens Google Calendar with the event filled in. */
export function googleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT_TITLE,
    dates: `${toUtcStamp(start())}/${toUtcStamp(end())}`,
    details: EVENT_DETAILS,
    location: PARTY_CONFIG.location.fullAddress,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
