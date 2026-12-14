import { defineTool } from '../types';

export default defineTool({
  slug: 'url-encoder',
  name: 'URL Encode and Decode',
  seoTitle: 'URL Encode and Decode: Percent-Encoding Tool with URL Parser',
  description:
    'Free URL encoder and decoder. Percent-encode text with encodeURIComponent or encodeURI, decode %20 and + back to text, and split a URL into its parameters.',
  category: 'dev',
  icon: 'Link',
  keywords: [
    'url encode',
    'url decode',
    'url encoder',
    'url decoder',
    'percent encoding',
    'url encode online',
    'urlencode',
    'urldecode',
    'encodeuricomponent',
    'decode url parameters',
    'url parser',
    'query string parser',
    '%20 decode',
  ],
  intro: 'Percent-encode text for use in a URL, or decode %XX sequences back into readable text.',
  howTo: [
    'Choose “Encode” or “Decode”.',
    'When encoding, pick encodeURIComponent for a single value or encodeURI for a whole URL.',
    'Tick “Space as +” for HTML form data.',
    'To inspect a link, paste it into “Paste a full URL”.',
  ],
  sections: [
    {
      heading: 'What is URL encoding?',
      body: [
        'URLs may only contain a limited set of ASCII characters (RFC 3986). Everything else, including spaces, accented letters and characters such as & and ?, is written as %XX, the hexadecimal value of each UTF-8 byte.',
        'For example, a space becomes %20 and “café” becomes caf%C3%A9.',
      ],
    },
    {
      heading: 'encodeURIComponent vs encodeURI',
      body: [
        'encodeURIComponent encodes everything except letters, digits and - _ . ! ~ * \' ( ). Use it for a single piece of a URL, such as a search term: “a&b=c” becomes a%26b%3Dc.',
        'encodeURI keeps the characters that give a URL its structure (: / ? # & = and so on). Use it for a complete URL; encoding a whole URL with encodeURIComponent would also encode the :// and / and break the link.',
      ],
    },
    {
      heading: '%20 or +? Spaces in URLs',
      body: [
        'In the path of a URL, a space is always %20. In a query string sent by an HTML form, spaces are encoded as + instead (application/x-www-form-urlencoded).',
      ],
    },
  ],
  faq: [
    {
      q: 'What does %20 mean in a URL?',
      a: 'It is an encoded space. Other common ones are %2F for /, %3F for ?, %26 for & and %3D for =.',
    },
    {
      q: 'Why does decoding fail with “not a valid percent-encoding”?',
      a: 'A % sign must be followed by exactly two hex digits, so a literal % such as “50% off” has to be written as %25.',
    },
    {
      q: 'Why do I see strange characters after decoding?',
      a: 'The text was probably encoded with a legacy character set such as Windows-1252 or ISO-8859-1 rather than UTF-8, or it was cut off mid-character.',
    },
    {
      q: 'Is it the same as URLEncoder in Java or urlencode in PHP?',
      a: 'Almost. They turn spaces into +, so encode with encodeURIComponent and tick “Space as +” to match. PHP’s rawurlencode matches encodeURIComponent with spaces as %20.',
    },
  ],
  related: ['base64', 'html-entities', 'json-formatter', 'qr-code-generator'],
  priority: 60,
  updated: '2026-10-29',
});
