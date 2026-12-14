import { defineTool } from '../types';

export default defineTool({
  slug: 'tdee-calculator',
  name: 'TDEE Calculator',
  seoTitle: 'TDEE Calculator: Daily Calories to Lose, Maintain or Gain Weight',
  description:
    'Free TDEE calculator using Mifflin-St Jeor. Enter height in ft/in, weight in lb and activity level to get your BMR, maintenance calories and macros to cut or bulk.',
  category: 'health',
  icon: 'Flame',
  keywords: [
    'tdee calculator',
    'total daily energy expenditure calculator',
    'maintenance calories calculator',
    'calorie calculator',
    'how many calories should i eat',
    'calories to lose weight',
    'bmr calculator',
    'basal metabolic rate calculator',
    'mifflin st jeor calculator',
    'macro calculator',
    'calorie deficit calculator',
    'calories to build muscle',
    'tdee calculator lbs',
    'protein intake calculator',
  ],
  intro: 'Find out how many Calories you burn in a day and how much to eat to lose fat, maintain or build muscle, with protein, fat and carb targets.',
  howTo: [
    'Pick your sex and choose US units (ft, in, lb) or metric units (cm, kg).',
    'Enter your age, height and weight.',
    'Choose the activity level closest to a typical week. Most people with a desk job who work out three times a week are Lightly active or Moderately active.',
  ],
  sections: [
    {
      heading: 'What TDEE and BMR mean',
      body: [
        'Your basal metabolic rate (BMR) is the energy your body uses at complete rest, for most people 60 to 70% of what they burn in a day. Total daily energy expenditure (TDEE) adds walking around, exercise and digesting food.',
        'TDEE is your maintenance calories: eat about that much and your weight holds steady; eat less and you lose weight; eat more and you gain.',
      ],
    },
    {
      heading: 'The Mifflin-St Jeor equation and activity multipliers',
      body: [
        'In metric units, BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5 for men, or − 161 for women. The Academy of Nutrition and Dietetics found it the most accurate predictive formula for healthy adults; the revised Harris-Benedict equation is shown alongside and usually comes out a little higher.',
        'BMR is then multiplied by an activity factor: 1.2 sedentary, 1.375 lightly active (exercise 1–3 days a week), 1.55 moderately active (3–5 days), 1.725 very active (6–7 days) and 1.9 extra active (hard daily training or a physical job).',
        'Example: a 30-year-old man who is 5 ft 10 in and 180 lb has a BMR of about 1,783 Calories. Moderately active, his TDEE is about 1,783 × 1.55 ≈ 2,763 Calories a day.',
      ],
    },
    {
      heading: 'How many Calories to lose fat or build muscle',
      body: [
        'A daily deficit of 500 Calories adds up to about 3,500 a week, roughly 1 lb (0.45 kg) of weight loss per week. The fat-loss target never goes below your BMR or below 1,200 Calories for women and 1,500 for men.',
        'For the man above: about 2,263 Calories a day to lose fat, 2,763 to maintain and 3,063 to build muscle with a 300-Calorie surplus.',
        'Protein: about 0.9 g per lb (2.0 g/kg) while cutting, 0.7 g per lb (1.6 g/kg) to maintain and 0.8 g per lb (1.8 g/kg) while bulking. Fat is about 25% of Calories and carbs fill the rest.',
      ],
    },
    {
      heading: 'Why your real number may differ',
      body: [
        'The most common error is overestimating activity: a desk job plus three gym sessions a week is usually lightly active. Eat at your target for two to three weeks, weigh yourself several times a week, then adjust by 100 to 200 Calories.',
        'Formulas are less accurate for very muscular athletes, people with obesity and adults over 65. Pregnancy, breastfeeding, thyroid conditions and some medications change your needs, so talk to a doctor or registered dietitian.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the difference between TDEE and BMR?',
      a: 'BMR is the energy you burn at complete rest. TDEE is BMR plus everything you do during the day; plan your eating around TDEE.',
    },
    {
      q: 'How many Calories should I eat to lose weight?',
      a: 'A common starting point is TDEE minus 500 Calories a day, about 1 lb of weight loss per week. Most women should not go below 1,200 Calories and most men below 1,500 without medical supervision.',
    },
    {
      q: 'Which activity level should I pick?',
      a: 'Choose based on a typical week, not your best one. If you train 3–5 days a week, pick moderately active; choose very active or extra active only if you train almost every day or have a physical job.',
    },
    {
      q: 'How much protein do I need?',
      a: 'The RDA is 0.8 g per kg (about 0.36 g per lb), but people who lift weights or are dieting usually do better at 1.6 to 2.2 g per kg (about 0.7 to 1 g per lb). For a 180 lb person that is roughly 130 to 180 g a day.',
    },
  ],
  related: ['bmi-calculator', 'body-fat-calculator', 'water-intake'],
  priority: 75,
  updated: '2026-10-29',
});
