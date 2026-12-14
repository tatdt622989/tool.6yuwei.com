import { defineTool } from '../types';

export default defineTool({
  slug: 'uuid-generator',
  name: 'UUID Generator',
  seoTitle: 'UUID Generator: Create v4 and v7 UUIDs/GUIDs Online in Bulk',
  description:
    'Free UUID generator. Create random v4 or time-ordered v7 UUIDs (GUIDs) in bulk, with or without hyphens, and decode any UUID’s version and timestamp.',
  category: 'dev',
  icon: 'Fingerprint',
  keywords: [
    'uuid generator',
    'guid generator',
    'uuid v4 generator',
    'uuid v7 generator',
    'generate uuid',
    'random uuid',
    'online uuid generator',
    'bulk uuid generator',
    'uuid decoder',
    'uuid version check',
    'uuidv7',
    'create guid',
  ],
  intro: 'Generate up to 100 random v4 or time-ordered v7 UUIDs at once, or paste one to see its version and creation time.',
  howTo: [
    'Choose “v4 random” for general-purpose IDs or “v7 time-ordered” for database primary keys, and set “How many” (1–100).',
    'Tick “Uppercase” or “No hyphens” if your system expects that format.',
    'Click “Copy all” or “Download .txt”. To inspect a UUID, paste it into “Decode a UUID”.',
  ],
  sections: [
    {
      heading: 'UUID v4 vs v7: which one should you use?',
      body: [
        'A version 4 UUID is 122 random bits and reveals nothing about when or where it was made, which makes it the safe default for anything exposed to users.',
        'Version 7, standardized in RFC 9562 (2024), starts with a 48-bit Unix timestamp in milliseconds, so new IDs sort after older ones and keep PostgreSQL and MySQL primary-key indexes compact and fast. The trade-off is that anyone can read the creation time.',
      ],
    },
    {
      heading: 'UUID vs GUID',
      body: [
        'They are the same thing. GUID is Microsoft’s name, often shown in uppercase inside braces, such as {3F2504E0-4F89-41D3-9A0C-0305E82C3301}. The decoder accepts braces and the urn:uuid: prefix.',
      ],
    },
    {
      heading: 'Can two UUIDs collide?',
      body: [
        'In practice, no. You would need to generate about 2.7 quintillion (2.7 × 10^18) v4 UUIDs to reach a 50% chance of a single duplicate. Real-world duplicates come from broken random number generators or copied IDs.',
      ],
    },
  ],
  faq: [
    {
      q: 'What does a UUID look like?',
      a: '32 hexadecimal digits in five groups as 8-4-4-4-12, for example 919108f7-52d1-4320-9bac-f847db4148a8. The first digit of the third group is the version.',
    },
    {
      q: 'Should I use UUIDs as database primary keys?',
      a: 'Yes, but prefer v7. Random v4 keys scatter inserts across the index; v7 keys are time-ordered and behave much like an auto-increment integer.',
    },
    {
      q: 'Can I get the creation time from a UUID?',
      a: 'Only from v1, v6 and v7. Paste one into the decoder to see the timestamp in your local time; v4 UUIDs contain no time information.',
    },
    {
      q: 'Is a UUID secure enough to use as a password reset token?',
      a: 'A v4 UUID from a secure generator is hard to guess, but v7 is less suitable because part of it is a predictable timestamp. For secrets, a dedicated random token is the better choice.',
    },
  ],
  related: ['password-generator', 'hash-generator', 'random-number', 'timestamp-converter'],
  priority: 55,
  updated: '2026-10-29',
});
