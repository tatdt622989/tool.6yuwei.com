import { defineTool } from '../types';

export default defineTool({
  slug: 'water-intake',
  name: 'Water Intake Calculator',
  seoTitle: 'Water Intake Calculator: How Much Water Should I Drink a Day?',
  description:
    'Free water intake calculator. Enter your weight in pounds or kg, activity and exercise to see how many ounces of water to drink a day and how many glasses that is.',
  category: 'health',
  icon: 'GlassWater',
  keywords: [
    'water intake calculator',
    'how much water should i drink a day',
    'daily water intake calculator',
    'water calculator',
    'how many ounces of water should i drink a day',
    'hydration calculator',
    'water intake calculator by weight',
    'how much water should i drink calculator',
    'how many glasses of water a day',
    'half your body weight in ounces',
    'water intake for exercise',
    'how much water to drink in hot weather',
  ],
  intro: 'See roughly how much water to drink each day based on your weight, activity, exercise and the weather, in fluid ounces or milliliters, plus how many glasses that is and when to drink them.',
  howTo: [
    'Choose US units (fl oz, lb) or metric units (ml, kg), then enter your weight and sex.',
    'Pick your daily activity and enter how many minutes you exercise on a typical day.',
    'Enter your glass or bottle size, for example 8 fl oz or 16.9 fl oz, and check the box if it is hot or you sweat a lot.',
    'Read your daily total and number of glasses, and use the schedule to spread them through the day.',
  ],
  sections: [
    {
      heading: 'How much water to drink: 30 to 40 ml per kg',
      body: [
        'Multiply your weight by 30 ml per kg if you mostly sit, 35 if you are moderately active and 40 if you are very active, about 0.46 to 0.61 fl oz per pound. Exercise adds about 17 fl oz (500 ml) per hour, and hot weather or heavy sweating another 17 fl oz.',
        'For example, a 150 lb person who mostly sits needs about 69 fl oz a day, or nine 8-ounce glasses.',
      ],
    },
    {
      heading: 'What official guidelines say',
      body: [
        'The National Academies of Sciences, Engineering, and Medicine set an adequate intake of total water of about 3.7 liters (125 fl oz) a day for men and 2.7 liters (91 fl oz) for women, with about 20% usually coming from food.',
        'From beverages, including plain water, that is about 13 cups (3.0 L) for men and 9 cups (2.2 L) for women.',
      ],
    },
    {
      heading: 'The 8x8 rule and how to check',
      body: [
        'Eight 8-ounce glasses a day (64 fl oz, about 1.9 L) is easy to remember but isn’t based on any specific study; for many adults it is a reasonable floor rather than a target.',
        'Pale yellow urine generally means you are well hydrated, while dark yellow means you should drink more. Thirst gets weaker with age, so older adults may need to drink on a schedule.',
      ],
    },
  ],
  faq: [
    {
      q: 'How much water should I drink a day?',
      a: 'About 30 to 40 ml per kilogram, or about half an ounce per pound: roughly 69 to 92 fl oz (2 to 2.7 liters) for a 150 lb adult, more if you exercise or it is hot.',
    },
    {
      q: 'Is the half-your-body-weight-in-ounces rule accurate?',
      a: 'It is a reasonable starting point: it equals about 33 ml per kg, inside the 30 to 40 ml/kg range.',
    },
    {
      q: 'Do coffee and tea count toward water intake?',
      a: 'Yes. Coffee, tea, milk and other drinks count toward total fluids, and moderate caffeine does not dehydrate you overall.',
    },
    {
      q: 'How much more water do I need when I exercise?',
      a: 'About 13 to 27 fl oz (400 to 800 ml) per hour depending on how much you sweat. For sessions longer than about an hour or in serious heat, a sports drink or electrolyte tablet helps replace sodium.',
    },
    {
      q: 'Can you drink too much water?',
      a: 'Yes, though it is rare in healthy people: several liters in a few hours can lower blood sodium to dangerous levels. If you have kidney disease, heart failure or a fluid limit, follow your doctor’s advice.',
    },
  ],
  related: ['tdee-calculator', 'bmi-calculator', 'body-fat-calculator', 'pomodoro'],
  priority: 55,
  updated: '2026-10-29',
});
