import { defineTool } from '../types';

export default defineTool({
  slug: 'password-generator',
  name: 'Password Generator',
  seoTitle: 'Password Generator: Create Strong, Random Passwords Online',
  description:
    'Free strong password generator. Create secure random passwords with your choice of length, letters, numbers and symbols. Generated in your browser and never sent.',
  category: 'generator',
  icon: 'KeyRound',
  keywords: [
    'password generator',
    'strong password generator',
    'random password generator',
    'secure password generator',
    'generate password',
    'password creator',
    '16 character password generator',
  ],
  intro:
    'Create a strong, random password in one click, pick the length and character types, and see how strong it is instantly.',
  howTo: [
    'Drag the slider to set the length.',
    'Choose the character types; tick “Exclude look-alikes” if you need to type or read the password out.',
    'Click “Copy” to use the password, or “Regenerate” for a new one; “Generate 10” gives you several.',
  ],
  sections: [
    {
      heading: 'What makes a password strong?',
      body: [
        'Length and randomness. A random 16-character password using upper and lowercase letters, numbers and symbols has more than 10^30 possible combinations, while names, dates or common words with a number on the end fall to dictionary attacks in seconds.',
        'NIST’s digital identity guidelines (SP 800-63B) put length first and recommend checking new passwords against lists of breached passwords.',
        'Use a different password for every site and store them in a password manager, so a leak at one service can’t open your other accounts. Turn on two-factor authentication wherever it is offered.',
      ],
    },
    {
      heading: 'Password strength and entropy',
      body: [
        'Entropy = length × log2(number of possible characters). Under 45 bits is weak, 45 to 70 bits is fair, 70 to 100 bits is strong, and over 100 bits is very strong. Adding length raises entropy faster than adding symbols.',
      ],
    },
  ],
  faq: [
    {
      q: 'How long should my password be?',
      a: 'At least 12 characters for everyday accounts, and 16 or more for email, banking and your password manager. Wi-Fi passwords can easily be 20 characters or longer.',
    },
    {
      q: 'Is it safe to use an online password generator?',
      a: 'It is safe here: the password is generated on your device and never sent anywhere.',
    },
    {
      q: 'What if a website doesn’t accept symbols?',
      a: 'Untick “Symbols” and add a few characters to the length, for example 20 instead of 16.',
    },
    {
      q: 'What are look-alike characters?',
      a: 'Characters that are easy to confuse, such as 0 and O, or 1, l and I. Exclude them when you have to type a password by hand or read it to someone.',
    },
    {
      q: 'How often should I change my password?',
      a: 'Current NIST guidance says a strong, unique password doesn’t need changing on a schedule. Change it right away if the service reports a breach or you suspect someone else knows it.',
    },
  ],
  related: ['word-counter', 'bmi-calculator', 'uuid-generator', 'hash-generator'],
  priority: 90,
  updated: '2026-10-29',
});
