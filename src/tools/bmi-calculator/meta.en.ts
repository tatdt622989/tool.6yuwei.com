import { defineTool } from '../types';

export default defineTool({
  slug: 'bmi-calculator',
  name: 'BMI Calculator',
  seoTitle: 'BMI Calculator: Check Your Body Mass Index in lb/ft or kg/cm',
  description:
    'Free BMI calculator for adults. Enter height and weight in feet, inches and pounds or in metric units to get your BMI, WHO category and healthy weight range.',
  category: 'health',
  icon: 'Scale',
  keywords: [
    'bmi calculator',
    'body mass index calculator',
    'calculate bmi',
    'bmi calculator for adults',
    'bmi calculator lbs and feet',
    'what is my bmi',
    'healthy weight calculator',
    'bmi chart',
  ],
  intro: 'Enter your height and weight to see your body mass index, where it falls on the WHO scale, and the healthy weight range for your height.',
  howTo: [
    'Choose US units (feet, inches, pounds) or metric units (centimeters, kilograms).',
    'Enter your height and weight. Your BMI updates as you type.',
    'See the healthy weight range for your height and roughly how much to gain or lose to reach it.',
  ],
  sections: [
    {
      heading: 'How BMI is calculated',
      body: [
        'BMI is weight (kg) ÷ height (m)², or 703 × weight (lb) ÷ height (in)² with pounds and inches.',
        'For example, 5 ft 9 in (69 inches) and 160 lb gives 703 × 160 ÷ 69² ≈ 23.6, a healthy BMI. A healthy weight for that height (BMI 18.5 to 24.9) is roughly 125 to 169 lb.',
      ],
    },
    {
      heading: 'BMI categories for adults',
      body: [
        'This calculator uses the World Health Organization categories, also used by the CDC and the NHS: below 18.5 is underweight, 18.5 to 24.9 is a healthy weight, 25 to 29.9 is overweight, and 30 or more is obesity, split into class I (30 to 34.9), class II (35 to 39.9) and class III (40 or more).',
        'Some health bodies recommend lower thresholds for people of South Asian, Chinese, Japanese or other Asian descent: a BMI of 23 or more may already be a reason to take action.',
      ],
    },
    {
      heading: 'What BMI can and can’t tell you',
      body: [
        'BMI is a screening number, not a diagnosis. It can’t tell muscle from fat, so muscular people may score as overweight, and older adults may score healthy while carrying more fat.',
        'A waist over 40 inches (102 cm) for men or 35 inches (88 cm) for women is linked to higher health risk even when BMI is normal. Talk to a doctor if your result worries you.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is a healthy BMI?',
      a: 'For adults, 18.5 to 24.9. Below 18.5 is underweight, 25 to 29.9 is overweight, and 30 or above is obesity.',
    },
    {
      q: 'Is BMI different for men and women?',
      a: 'No. Adults use the same categories regardless of sex, though women tend to have more body fat than men at the same BMI.',
    },
    {
      q: 'Can I use this BMI calculator for children?',
      a: 'It calculates the number, but children and teens are assessed with BMI-for-age percentiles that depend on age and sex, not the adult categories.',
    },
  ],
  related: ['word-counter', 'password-generator', 'tdee-calculator', 'body-fat-calculator'],
  priority: 80,
  updated: '2026-10-29',
});
