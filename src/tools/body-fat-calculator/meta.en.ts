import { defineTool } from '../types';

export default defineTool({
  slug: 'body-fat-calculator',
  name: 'Body Fat Calculator',
  seoTitle: 'Body Fat Calculator: US Navy Method With a Tape Measure (in or cm)',
  description:
    'Free body fat calculator using the US Navy tape method. Enter neck, waist and hips in inches or cm to get body fat percentage, fat mass, lean mass and ACE category.',
  category: 'health',
  icon: 'Activity',
  keywords: [
    'body fat calculator',
    'body fat percentage calculator',
    'navy body fat calculator',
    'us navy body fat calculator',
    'body fat calculator inches',
    'body fat calculator tape measure',
    'how to calculate body fat percentage',
    'body fat percentage chart',
    'body fat calculator for women',
    'body fat calculator for men',
    'lean body mass calculator',
    'healthy body fat percentage',
    'navy tape test calculator',
  ],
  intro:
    'Measure your neck and waist (plus hips for women) with a soft tape to estimate your body fat percentage with the US Navy formula.',
  howTo: [
    'Pick your sex and US or metric units.',
    'Enter your age, height, weight, neck and waist; women also enter hips.',
    'Compare your result with the American Council on Exercise ranges in the table.',
  ],
  sections: [
    {
      heading: 'How the US Navy body fat formula works',
      body: [
        'The Hodgdon and Beckett equations from 1984 are still the basis of the military tape test. In inches, men: 86.010 × log10(waist − neck) − 70.041 × log10(height) + 36.76. Women: 163.205 × log10(waist + hip − neck) − 97.684 × log10(height) − 78.387.',
        'Example: a 30-year-old man who is 5 ft 9 in with a 15 in neck and 34 in waist comes out at about 17.9%, in the Fitness range.',
        'The Deurenberg estimate shown for comparison uses only BMI, age and sex, so it tends to overestimate body fat in people who lift or play sports.',
      ],
    },
    {
      heading: 'How to measure for an accurate result',
      body: [
        'Use a non-stretch tape, level and snug on bare skin after a normal exhale, and average two or three readings. Being off by half an inch at the waist can move the result by about one percentage point.',
        'Neck: just below the Adam’s apple. Waist: men at the navel, women at the narrowest point. Hips (women only): the widest part of the buttocks.',
      ],
    },
    {
      heading: 'Body fat percentage chart for men and women',
      body: [
        'ACE ranges for men: essential fat 2–5%, athletes 6–13%, fitness 14–17%, average 18–24%, obese 25% or more. Women: essential fat 10–13%, athletes 14–20%, fitness 21–24%, average 25–31%, obese 32% or more.',
        'Very low body fat is not a goal: women who stay below the essential range for long periods can lose their period and bone density.',
      ],
    },
    {
      heading: 'Tape method vs. smart scales, DEXA and calipers',
      body: [
        'Smart scales can swing 3 to 5 points with hydration, and calipers depend on the person pinching. Compared with DEXA, the Navy formula is typically off by about 3 to 4 percentage points, similar to consumer scales.',
        'Pick one method and track the trend. For a precise number, get a DEXA scan.',
      ],
    },
  ],
  faq: [
    {
      q: 'How accurate is the Navy body fat calculator?',
      a: 'Usually within about 3 to 4 percentage points of a DEXA scan. It is less reliable for very muscular people and people with a lot of abdominal fat.',
    },
    {
      q: 'What is a healthy body fat percentage?',
      a: 'On the ACE chart, 14–24% for most adult men and 21–31% for most adult women. Obesity starts at 25% for men and 32% for women.',
    },
    {
      q: 'Why do women need a hip measurement?',
      a: 'Women store more fat around the hips and thighs, so the women’s equation adds hip circumference. The men’s equation uses only neck and waist.',
    },
    {
      q: 'Is this the same as the military tape test?',
      a: 'It uses the same Hodgdon and Beckett equations, but each service sets its own body fat limits by age and sex, so check your branch’s current standards.',
    },
  ],
  related: ['bmi-calculator', 'tdee-calculator', 'water-intake'],
  priority: 60,
  updated: '2026-10-29',
});
