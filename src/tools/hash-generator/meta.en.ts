import { defineTool } from '../types';

export default defineTool({
  slug: 'hash-generator',
  name: 'Hash Generator',
  seoTitle: 'Hash Generator: MD5, SHA-1, SHA-256, SHA-512 for Text and Files',
  description:
    'Free hash generator for text and files: MD5, SHA-1, SHA-256 and SHA-512 at once. Verify a download against its checksum. Files never leave your device.',
  category: 'dev',
  icon: 'Hash',
  keywords: [
    'hash generator',
    'sha256 generator',
    'md5 generator',
    'md5 hash generator',
    'sha256 hash online',
    'sha256 checksum',
    'file checksum calculator',
    'verify sha256 checksum',
    'sha1 generator',
    'sha512 generator',
    'checksum calculator',
    'online hash calculator',
    'md5 checksum file',
  ],
  intro: 'Calculate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 for any text or file in one go, and paste a published checksum to confirm that a download is intact and untampered.',
  howTo: [
    'Choose “Text” or “File”, then type text or choose or drop a file.',
    'To verify a download, paste the checksum from the publisher’s site into “Compare with a checksum”.',
    'Tick “Uppercase output” if you need uppercase hex, as shown by Windows tools.',
  ],
  sections: [
    {
      heading: 'What is a hash?',
      body: [
        'A hash function turns input of any size into a fixed-length fingerprint: the same input always gives the same hash, changing a single bit changes it completely, and you cannot get the original data back. MD5 produces 128 bits (32 hex characters), SHA-1 160 bits (40), SHA-256 256 bits (64) and SHA-512 512 bits (128).',
      ],
    },
    {
      heading: 'How to verify a download with SHA-256',
      body: [
        'Projects such as Ubuntu, Python and VS Code publish a SHA-256 checksum next to each download. Choose “File”, select the download and paste the published value: “Match” means the file is identical to what the publisher released, and “No match” means it is corrupted, incomplete or not the file you expected.',
        'On the command line: certutil -hashfile file.iso SHA256 or Get-FileHash file.iso in PowerShell on Windows, shasum -a 256 file.iso on macOS, and sha256sum file.iso on Linux.',
      ],
    },
    {
      heading: 'MD5 and SHA-1 are broken for security',
      body: [
        'Practical collision attacks exist for MD5 (since 2004) and SHA-1 (Google’s SHAttered, 2017), so don’t use them for digital signatures or certificates; they are still fine for spotting accidental corruption. For security, use SHA-256 or stronger, as recommended by NIST.',
      ],
    },
    {
      heading: 'Don’t store passwords as plain hashes',
      body: [
        'Fast hashes like MD5 and SHA-256 let attackers test billions of password guesses per second on a GPU. Store passwords with a slow, salted algorithm such as Argon2id, bcrypt or scrypt; OWASP recommends Argon2id first.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can a hash be decrypted or reversed?',
      a: 'No. “MD5 decrypt” sites only look up hashes of common words and leaked passwords in precomputed tables; they cannot reverse a hash of random data.',
    },
    {
      q: 'Why is my hash different from another tool’s?',
      a: 'Usually the input differs: a trailing newline (echo adds one unless you use -n), Windows CRLF line endings, extra spaces or a different encoding. This tool hashes text exactly as typed, encoded as UTF-8.',
    },
    {
      q: 'Is it safe to hash confidential files here?',
      a: 'Yes. Files are hashed on your device and are not uploaded.',
    },
    {
      q: 'Is there a file size limit?',
      a: 'Files up to a few hundred MB work well on most computers. For multi-gigabyte ISO images, use the command-line tools above.',
    },
    {
      q: 'Which algorithm should I use?',
      a: 'SHA-256 for almost everything. Use MD5 or SHA-1 only to match a checksum someone published in that format.',
    },
    {
      q: 'Does uppercase or lowercase matter?',
      a: 'No. Hex is case-insensitive, and the compare box ignores case and spaces.',
    },
  ],
  related: ['password-generator', 'base64', 'uuid-generator', 'jwt-decoder'],
  priority: 55,
  updated: '2026-10-29',
});
