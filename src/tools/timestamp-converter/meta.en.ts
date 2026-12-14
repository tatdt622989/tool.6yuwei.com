import { defineTool } from '../types';

export default defineTool({
  slug: 'timestamp-converter',
  name: 'Unix Timestamp Converter',
  seoTitle: 'Unix Timestamp Converter: Epoch Time to Date and Back',
  description:
    'Free epoch converter. Get the current Unix timestamp, convert seconds or milliseconds to a date in your time zone, UTC and ISO 8601, or a date to a timestamp.',
  category: 'dev',
  icon: 'Clock',
  keywords: [
    'unix timestamp converter',
    'epoch converter',
    'timestamp to date',
    'epoch to date',
    'unix time converter',
    'current unix timestamp',
    'date to timestamp',
    'epoch time',
    'unix timestamp milliseconds',
    'convert timestamp to date',
    'iso 8601 converter',
    'utc timestamp',
    'posix time',
  ],
  intro: 'Check the current Unix timestamp, or convert between epoch time and human-readable dates, with seconds and milliseconds detected automatically and every result shown in your local time, UTC and ISO 8601.',
  howTo: [
    'The live clock at the top shows the current timestamp; click “Copy seconds” or “Copy milliseconds” to grab it.',
    'Under “Timestamp to date”, paste a timestamp; “Auto-detect” works out seconds or milliseconds, or pick the unit yourself.',
    'Under “Date to timestamp”, pick a date and time and say whether it is your local time or UTC.',
  ],
  sections: [
    {
      heading: 'What is a Unix timestamp?',
      body: [
        'A Unix timestamp, also called epoch time, is the number of seconds since 00:00:00 UTC on January 1, 1970. The same instant has the same timestamp in New York, London and Tokyo; only the local wall-clock time differs.',
        'Unix time ignores leap seconds, so every day is exactly 86,400 seconds. Dates before 1970 are negative: -86400 is 00:00:00 UTC on December 31, 1969.',
      ],
    },
    {
      heading: 'Seconds or milliseconds?',
      body: [
        'PHP’s time(), Python’s time.time(), MySQL’s UNIX_TIMESTAMP() and date +%s count seconds; JavaScript’s Date.now() and Java’s System.currentTimeMillis() count milliseconds.',
        'Read milliseconds as seconds and you land tens of thousands of years in the future; read seconds as milliseconds and you get a date in January 1970. If your value sits on a boundary, choose the unit manually.',
      ],
    },
    {
      heading: 'Time zones, daylight saving time and ISO 8601',
      body: [
        'ISO 8601 looks like 2026-10-29T09:30:00-04:00: the suffix is the offset from UTC, and a trailing Z means UTC itself.',
        'Offsets change with daylight saving time. In 2026, US clocks spring forward on March 8 and fall back on November 1, so New York is UTC-4 (EDT) in summer and UTC-5 (EST) in winter; the converter applies the offset in force at that instant.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the Year 2038 problem?',
      a: 'Older systems store Unix time as a signed 32-bit integer whose maximum, 2147483647, is 03:14:07 UTC on January 19, 2038; one second later it overflows and the date jumps back to 1901. Modern systems use 64-bit time.',
    },
    {
      q: 'Why is my converted time off by several hours?',
      a: 'Usually a UTC time is being read as local time or the other way round. Check whether you are looking at the local time row or the UTC row, and choose the right time zone when converting a date.',
    },
    {
      q: 'How do I tell if a timestamp is in seconds or milliseconds?',
      a: 'Count the digits. For current dates, seconds have 10 digits (for example 1761717600) and milliseconds have 13 (1761717600000); microseconds have 16 and nanoseconds 19.',
    },
    {
      q: 'How do I get the current timestamp in code?',
      a: 'JavaScript: Math.floor(Date.now() / 1000). Python: int(time.time()). PHP: time(). Bash on Linux or macOS: date +%s.',
    },
    {
      q: 'Does this tool get the time from a server?',
      a: 'No. The current timestamp comes from your device’s clock; if it looks wrong, sync your computer’s clock.',
    },
  ],
  related: ['timezone-converter', 'date-diff', 'jwt-decoder', 'countdown-timer'],
  priority: 60,
  updated: '2026-10-29',
});
