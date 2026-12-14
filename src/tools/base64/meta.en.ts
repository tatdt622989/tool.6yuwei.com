import { defineTool } from '../types';

export default defineTool({
  slug: 'base64',
  name: 'Base64 Encode and Decode',
  seoTitle: 'Base64 Decode and Encode Online: UTF-8 and URL-Safe Converter',
  description:
    'Free Base64 decoder and encoder with full UTF-8 support for accents and emoji. Handles URL-safe Base64 (base64url) and missing padding. Runs in your browser.',
  category: 'dev',
  icon: 'Code',
  keywords: [
    'base64 decode',
    'base64 encode',
    'base64 decoder',
    'base64 encoder',
    'base64 decode online',
    'base64 to text',
    'text to base64',
    'base64 converter',
    'base64url decode',
    'url safe base64',
    'base64 utf-8',
    'decode base64 string',
  ],
  intro: 'Turn text into Base64 or decode a Base64 string back to readable text, with accented letters, emoji and non-Latin scripts coming back exactly as they went in.',
  howTo: [
    'When encoding, tick “URL-safe (- _)” and “Strip trailing =” to get the base64url form used in URLs and JWTs.',
    'Click “Reverse with result” to convert it back and double-check.',
  ],
  sections: [
    {
      heading: 'What is Base64?',
      body: [
        'Base64, defined in RFC 4648, represents any binary data with 64 printable characters: A–Z, a–z, 0–9, + and /. Every 3 bytes become 4 characters, with = as padding, so the output is about 4/3 the size of the input, roughly 33% larger.',
      ],
    },
    {
      heading: 'Why btoa() fails on emoji and accented text',
      body: [
        'The browser’s built-in btoa() only accepts code points from 0 to 255, so “café ☕” or any emoji throws an error.',
        'The fix is to convert the text to UTF-8 bytes first and then Base64-encode the bytes. “café” encodes to Y2Fmw6k=, the same result you get from Python, Node or the base64 command on macOS and Linux.',
      ],
    },
    {
      heading: 'Standard Base64 vs URL-safe Base64 (base64url)',
      body: [
        'Because + and / have special meaning in URLs and = is often read as a separator, RFC 4648 section 5 defines base64url: - instead of +, _ instead of /, and usually no trailing =. JWTs, OAuth PKCE code challenges and many cloud tokens use it.',
        'When decoding, this tool accepts both alphabets, with or without padding, and ignores spaces and line breaks such as the 76-character lines in MIME email.',
      ],
    },
    {
      heading: 'Command-line equivalents',
      body: [
        'On macOS and Linux, echo -n "hello" | base64 prints aGVsbG8=, and echo aGVsbG8= | base64 --decode (or -D on older macOS) reverses it. Without -n, a trailing newline is encoded too and you get aGVsbG8K instead.',
        'In PowerShell, use [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("hello")).',
      ],
    },
  ],
  faq: [
    {
      q: 'Is Base64 encryption?',
      a: 'No. Anyone can reverse Base64 in a second. Use real encryption to protect data, and bcrypt or Argon2 to store passwords.',
    },
    {
      q: 'Why do I get garbled text when decoding?',
      a: 'Usually the original data was not UTF-8 text: a binary file such as an image or PDF, text in an older encoding like Windows-1252 or Shift_JIS, or a truncated string.',
    },
    {
      q: 'What does “not UTF-8 text” mean?',
      a: 'The Base64 decoded into a file, typically an image, PDF or ZIP, not text. The tool shows the first 64 bytes in hex: ff d8 ff is a JPEG, 89 50 4e 47 is a PNG and 25 50 44 46 is a PDF.',
    },
    {
      q: 'Why does my Base64 end with = or ==?',
      a: 'That is padding: if the last 3-byte block has only 1 or 2 bytes, one or two = signs are added so the length is a multiple of 4. This tool also decodes strings without them.',
    },
    {
      q: 'How do I convert an image to Base64?',
      a: 'Use the Image to Base64 tool on this site to get a data: URI and the raw Base64 string.',
    },
  ],
  related: ['image-to-base64', 'url-encoder', 'jwt-decoder', 'hash-generator', 'json-formatter'],
  priority: 65,
  updated: '2026-10-29',
});
