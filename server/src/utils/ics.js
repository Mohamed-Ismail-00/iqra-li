// One all-day event in iCalendar format (RFC 5545), for «أضف لتقويمي».
function icsDate(date) {
  return date.toISOString().slice(0, 10).replace(/-/g, "");
}

// Commas, semicolons and backslashes are escaped; new lines become \n.
function icsText(text) {
  return text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, "\\n");
}

function buildIcs({ id, title, date, description }) {
  const nextDay = new Date(date.getTime() + 24 * 60 * 60 * 1000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//iqra-li//deadlines//EN",
    "BEGIN:VEVENT",
    `UID:${id}@iqra-li`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${icsDate(date)}`,
    `DTEND;VALUE=DATE:${icsDate(nextDay)}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}

module.exports = { buildIcs };
