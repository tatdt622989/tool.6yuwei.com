import { defineTool } from '../types';

export default defineTool({
  slug: 'zodiac-finder',
  name: 'Chinese Zodiac Calculator',
  seoTitle: 'Chinese Zodiac Calculator: Find Your Animal Sign by Birthday',
  description:
    'Free Chinese zodiac calculator. Enter your birthday to find your animal sign, element and yin or yang, using the Lunar New Year cutoff for Jan and Feb births.',
  category: 'time',
  icon: 'Sparkles',
  keywords: [
    'chinese zodiac calculator',
    'chinese zodiac',
    'what is my chinese zodiac',
    'chinese zodiac by birthday',
    'chinese zodiac years',
    'chinese zodiac chart',
    'chinese zodiac element calculator',
    'chinese new year animal',
    'lunar new year zodiac',
    'year of the horse 2026',
    'year of the goat 2027',
    'fire horse',
    'chinese birth year animal',
    'zodiac animals in order',
  ],
  intro: 'Enter your date of birth to find your Chinese zodiac animal, element and yin or yang.',
  howTo: [
    'Pick your birthday in “Date of birth”.',
  ],
  sections: [
    {
      heading: 'Why your birthday matters, not just the year',
      body: [
        'The new animal begins on Lunar New Year, which falls between January 21 and February 20, not on January 1. If you were born before it, your animal is the one for the previous year.',
        'For example, Lunar New Year 2024 was on February 10, so someone born on February 9, 2024 is a Water Rabbit, while a baby born the next day is a Wood Dragon.',
      ],
    },
    {
      heading: 'The 12 animals and the five elements',
      body: [
        'The animals always come in this order: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat (also called Sheep or Ram), Monkey, Rooster, Dog and Pig. The cycle repeats every 12 years.',
        'Each element lasts two years, one yang year then one yin year. By the last digit of the lunar year: 0 and 1 are Metal, 2 and 3 Water, 4 and 5 Wood, 6 and 7 Fire, 8 and 9 Earth; even digits are yang and odd digits yin. The same combination, such as the Fire Horse, comes back only every 60 years.',
      ],
    },
    {
      heading: 'Compatible signs in Chinese tradition',
      body: [
        'Traditional matchmaking groups the animals into four “trines” said to get along well: Rat, Dragon and Monkey; Ox, Snake and Rooster; Tiger, Horse and Dog; and Rabbit, Goat and Pig. Each animal’s opposite, six places away (such as Rat and Horse), is seen as a clash.',
        'These pairings are folklore rather than science.',
      ],
    },
  ],
  faq: [
    {
      q: 'What Chinese zodiac animal is 2026?',
      a: '2026 is the Year of the Fire Horse (丙午), from Lunar New Year on February 17, 2026 until February 5, 2027.',
    },
    {
      q: 'What is the Chinese zodiac for 2027?',
      a: '2027 is the Year of the Fire Goat (丁未), beginning on February 6, 2027.',
    },
    {
      q: 'Is the Goat the same as the Sheep or Ram?',
      a: 'Yes. The Chinese word 羊 covers goats and sheep, so all three names are used for the same sign.',
    },
    {
      q: 'Which years does the calculator support?',
      a: 'Birthdays from January 31, 1900 to the end of 2100.',
    },
  ],
  related: ['new-year-countdown', 'timezone-converter', 'spin-wheel', 'birthday-candles', 'birthday-moon', 'random-number'],
  priority: 70,
  updated: '2026-10-29',
});
