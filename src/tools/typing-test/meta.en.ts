import { defineTool } from '../types';

export default defineTool({
  slug: 'typing-test',
  name: 'Typing Speed Test',
  seoTitle: 'Typing Speed Test: Check Your WPM and Accuracy in 1 Minute',
  description:
    'Free typing speed test. Type a short passage for 30 seconds, 1 minute or 2 minutes and get your WPM, accuracy and errors, with mistakes highlighted as you go.',
  category: 'test',
  icon: 'Keyboard',
  keywords: [
    'typing test',
    'typing speed test',
    'wpm test',
    'words per minute test',
    '1 minute typing test',
    'typing speed',
    'how fast do i type',
    'typing test wpm',
    'free typing test',
    'keyboard typing test',
    'typing accuracy test',
    'average typing speed',
    'net wpm',
    'touch typing test',
    'typing test for jobs',
  ],
  intro: 'Find out how many words per minute you type.',
  howTo: [
    'Pick 30 sec, 1 min or 2 min; the 1-minute test is the usual benchmark.',
    'Click the box under “Type here” and type the passage exactly as shown; the timer starts on your first key.',
    'Capital letters and punctuation count. Use Backspace to fix mistakes.',
    'When time is up you’ll see your WPM, accuracy and errors. Press “Try again” or Esc to restart.',
  ],
  sections: [
    {
      heading: 'How WPM is calculated',
      body: [
        'A “word” is five characters, including spaces and punctuation. WPM is correct characters ÷ 5 ÷ minutes, so 300 correct characters in 1 minute is 60 WPM.',
        'Net WPM, the headline number here, counts only what ended up correct. Accuracy counts every keystroke, so a mistake you later fixed still lowers it.',
      ],
    },
    {
      heading: 'What is a good typing speed?',
      body: [
        'Daily typists often reach 50 to 60 WPM, professional typists and transcriptionists usually work at 70 to 90 WPM, and competitive typists can exceed 120 WPM on short tests.',
        'This test rates your net WPM: under 20 is Getting started, 20 to 39 Beginner, 40 to 59 Average, 60 to 79 Fast, 80 to 99 Very fast and 100 or more Lightning. Many admin, data entry and customer support jobs ask for 40 to 60 WPM.',
      ],
    },
    {
      heading: 'How to type faster',
      body: [
        'Learn touch typing: rest your fingers on the home row (A S D F and J K L ;) and let each finger handle its own keys. It feels slower at first, but most people overtake their old speed within a few weeks.',
        'Focus on accuracy before speed, keep an even rhythm, and practice for 10 to 15 minutes a day.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the average typing speed?',
      a: 'About 40 words per minute for adults; 60 WPM or more is considered fast.',
    },
    {
      q: 'Is 60 WPM good?',
      a: 'Yes. It is well above average and meets most office and data entry requirements, especially with accuracy of 95% or higher.',
    },
    {
      q: 'What is the difference between raw WPM and net WPM?',
      a: 'Raw WPM counts every character you typed; net WPM counts only the characters that are correct at the end. Employers usually look at net WPM and accuracy.',
    },
    {
      q: 'Should I fix my mistakes during the test?',
      a: 'Fixing them raises your net WPM, but it takes time and the original mistake still lowers your accuracy.',
    },
    {
      q: 'Can I take the typing test on a phone?',
      a: 'Yes, but phone keyboards and autocorrect make scores lower and less comparable; use a physical keyboard for a meaningful WPM.',
    },
  ],
  related: ['keyboard-tester', 'word-counter', 'cps-test', 'reaction-test'],
  priority: 80,
  updated: '2026-10-29',
});
