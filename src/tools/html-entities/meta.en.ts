import { defineTool } from '../types';

export default defineTool({
  slug: 'html-entities',
  name: 'HTML Entity Encoder / Decoder',
  seoTitle: 'HTML Entity Encoder and Decoder: Escape and Unescape HTML Online',
  description:
    'Free HTML entity encoder and decoder. Escape < > & and quotes so text is safe in HTML, or decode &amp;, &nbsp;, &copy; and numeric codes back to plain text.',
  category: 'dev',
  icon: 'CodeXml',
  keywords: [
    'html entity encoder',
    'html entity decoder',
    'html escape',
    'html unescape',
    'html entities',
    'html encode online',
    'html decode online',
    'escape html characters',
    'html special characters',
    'html character codes',
    'nbsp',
    'html entities list',
    'unicode to html entity',
  ],
  intro:
    'Escape text so it displays safely inside HTML, or turn entities like &lt; &amp; &copy; back into normal characters.',
  howTo: [
    'Choose “Encode (escape)” or “Decode (unescape)” at the top.',
    'When encoding, pick “Special characters only” or “Also all non-ASCII”, and the entity style: named, decimal or hex.',
    'Paste your text and click “Copy result”.',
  ],
  sections: [
    {
      heading: 'Which characters must be escaped in HTML?',
      body: [
        'Five characters must be escaped to show as text: & < > " and \', written &amp; &lt; &gt; &quot; and &#39;. To display <b>AT&T</b>, write &lt;b&gt;AT&amp;T&lt;/b&gt;.',
        'With UTF-8 you don’t need to escape characters such as é, €, © or emoji. Choose “Also all non-ASCII” only when the output must be pure ASCII.',
      ],
    },
    {
      heading: 'Named, decimal and hex character references',
      body: [
        '&copy;, &#169; and &#xA9; are the same character. Only about 2,000 characters have names; numeric references work for every Unicode code point.',
        '&apos; is defined in HTML5 and XML but not in HTML 4, so a single quote is written as &#39;.',
      ],
    },
    {
      heading: 'Escaping and XSS',
      body: [
        'Inserting user input into a page without escaping it is the root cause of cross-site scripting (XSS); escaping turns <script>…</script> into plain, harmless text.',
        'HTML escaping only protects HTML content and quoted attributes; JavaScript strings, URLs and CSS each need their own escaping. In real projects, rely on your framework’s automatic escaping.',
      ],
    },
    {
      heading: 'Non-breaking spaces and other invisible characters',
      body: [
        '&nbsp; is a space that never breaks across lines and is not collapsed, useful between a number and its unit (10&nbsp;kg). Use CSS margins and padding, not rows of &nbsp;, for layout.',
        '&shy; marks where a long word may be hyphenated, and &thinsp; is a narrow space used in typography.',
      ],
    },
  ],
  faq: [
    {
      q: 'Do I need to escape quotes in HTML text?',
      a: 'Not in normal text content. Quotes only need escaping inside attribute values that use the same quote character, for example title="She said &quot;hi&quot;".',
    },
    {
      q: 'Why does decoding leave some entities unchanged?',
      a: 'Unknown names such as &foo; and entities missing their final semicolon are left as they are. Entity names are case-sensitive, so &Omega; and &omega; are different characters.',
    },
    {
      q: 'Should I write © or &copy;?',
      a: 'On a UTF-8 page you can type © directly. Use &copy; when you want the source to stay ASCII-only.',
    },
    {
      q: 'How do I show HTML code on a web page?',
      a: 'Encode it here and put the result inside <pre><code>…</code></pre>; otherwise the browser treats the tags as real markup.',
    },
  ],
  related: ['url-encoder', 'markdown-preview', 'base64', 'regex-tester'],
  priority: 35,
  updated: '2026-10-29',
});
