import { defineTool } from '../types';

export default defineTool({
  slug: 'json-formatter',
  name: 'JSON Formatter',
  seoTitle: 'JSON Formatter and Validator: Beautify, Minify and Fix JSON',
  description:
    'Free JSON formatter and validator. Beautify or minify JSON, sort keys, and get the exact line and column of any syntax error with a plain-English fix.',
  category: 'dev',
  icon: 'Braces',
  keywords: [
    'json formatter',
    'json validator',
    'json beautifier',
    'json pretty print',
    'json minify',
    'format json online',
    'json lint',
    'json checker',
    'json viewer',
    'validate json',
    'json syntax error',
    'sort json keys',
    'json formatter online',
  ],
  intro:
    'Paste JSON to pretty-print or minify it; if it is invalid, you get the exact line and column and what is wrong.',
  howTo: [
    'Paste JSON into the “JSON input” box, or click “Load sample”.',
    'Choose “Beautify” with 2 spaces, 4 spaces or Tab, or choose “Minify”.',
    'Tick “Sort keys” to order object keys alphabetically.',
  ],
  sections: [
    {
      heading: 'The JSON errors you will hit most often',
      body: [
        'JSON (RFC 8259) is much stricter than JavaScript. The usual suspects are a trailing comma ({"a": 1,}), single quotes, unquoted keys ({name: "x"}), comments, and NaN, Infinity or undefined.',
      ],
    },
    {
      heading: 'Beautify vs minify',
      body: [
        'Beautifying adds line breaks and indentation. Two spaces is the default in most JavaScript projects; four spaces matches Python’s json.dumps(indent=4).',
        'Minifying removes every unnecessary space and line break, typically shrinking pretty-printed JSON by 20% to 40%.',
      ],
    },
    {
      heading: 'Why sorting keys helps',
      body: [
        'Object keys have no meaningful order, but APIs often emit them in different orders. Sort both documents, then diff the output; array order is kept because it is significant.',
      ],
    },
    {
      heading: 'Large numbers and other things to watch',
      body: [
        'JavaScript numbers are 64-bit floats, so integers above 9,007,199,254,740,991 (2^53 − 1) lose precision. If a long ID changes after formatting, the source should send it as a string.',
        'With duplicate keys, most parsers keep only the last value, so the output shows just one of them.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why does it say a trailing comma is not allowed?',
      a: 'Strict JSON does not allow a comma after the last item. Remove the comma before the closing } or ].',
    },
    {
      q: 'Can it format JSON with comments (JSONC) like tsconfig.json?',
      a: 'No. Comments are not valid JSON; remove them first, or use a JSONC-aware editor such as VS Code.',
    },
    {
      q: 'What is the difference between a JSON formatter and a JSON validator?',
      a: 'A validator only tells you whether the text is valid JSON; a formatter rewrites it with consistent indentation.',
    },
    {
      q: 'How large a file can it handle?',
      a: 'Several megabytes are fine; files of tens of MB may make the page slow.',
    },
  ],
  related: ['text-diff', 'base64', 'jwt-decoder', 'url-encoder'],
  priority: 75,
  updated: '2026-10-29',
});
