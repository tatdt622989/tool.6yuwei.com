import { defineTool } from '../types';

export default defineTool({
  slug: 'lorem-ipsum',
  name: 'Lorem Ipsum Generator',
  seoTitle: 'Lorem Ipsum Generator: Placeholder Text by Paragraph or Word',
  description:
    'Free Lorem Ipsum generator. Create placeholder text by paragraphs, sentences, words or characters, optionally starting with “Lorem ipsum dolor sit amet”.',
  category: 'text',
  icon: 'Pilcrow',
  keywords: [
    'lorem ipsum generator',
    'lorem ipsum',
    'placeholder text',
    'dummy text generator',
    'filler text',
    'lorem ipsum dolor sit amet',
    'lorem ipsum paragraphs',
    'lorem ipsum 100 words',
    'random text generator',
    'placeholder text generator',
    'lorem ipsum html',
    'sample text for design',
    'blind text',
  ],
  intro:
    'Generate classic Lorem Ipsum placeholder text for mockups, wireframes and templates.',
  howTo: [
    'Under “Generate”, choose Paragraphs, Sentences, Words or Characters, then enter how many you need.',
    'Untick “Start with “Lorem ipsum dolor sit amet”” for a random opening.',
    'Tick “Wrap in <p> tags” to wrap each paragraph in <p>…</p> for HTML.',
  ],
  sections: [
    {
      heading: 'What is Lorem Ipsum?',
      body: [
        'Lorem Ipsum is scrambled Latin from sections 1.10.32 and 1.10.33 of Cicero’s “De finibus bonorum et malorum”, written in 45 BC. The words look like real language but carry no meaning, so reviewers focus on typography and layout instead of the copy.',
      ],
    },
    {
      heading: 'How much placeholder text do you need?',
      body: [
        'Match the filler to the real content: a blog post excerpt is about 50 words, a product card description 20 to 30 words, a meta description about 155 characters and a tweet-sized snippet 280 characters or less.',
        'The Characters option stops at the last whole word that fits. For long-form layouts use 3 to 5 paragraphs; body text reads best at about 50 to 75 characters per line.',
      ],
    },
    {
      heading: 'When not to use Lorem Ipsum',
      body: [
        'Test with real or realistic copy before launch: real headlines run longer, and translations can be twice as long as the English original. Search your pages for “lorem” before going live so no filler text gets indexed.',
      ],
    },
  ],
  faq: [
    {
      q: 'What does Lorem Ipsum mean?',
      a: 'Nothing, by design. The original phrase “dolorem ipsum” means “pain itself”, but the cut-up words no longer form meaningful sentences.',
    },
    {
      q: 'How do I generate 100 words of Lorem Ipsum?',
      a: 'Choose Words and enter 100; the output contains exactly 100 words.',
    },
    {
      q: 'Is it OK to use Lorem Ipsum on a live website?',
      a: 'Only temporarily. Search engines treat it as low-quality content, and visitors may think the site is broken.',
    },
    {
      q: 'Can I use the generated text commercially?',
      a: 'Yes. Lorem Ipsum comes from a public-domain classical text, and the output is free to use in any project.',
    },
  ],
  related: ['word-counter', 'case-converter', 'markdown-preview', 'random-number', 'password-generator', 'image-resizer'],
  priority: 30,
  updated: '2026-10-29',
});
