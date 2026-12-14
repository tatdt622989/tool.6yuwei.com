import { defineTool } from '../types';

export default defineTool({
  slug: 'due-date-calculator',
  name: 'Due Date Calculator',
  seoTitle: 'Due Date Calculator: How Far Along Am I, Trimester and Key Dates',
  description:
    'Free due date calculator. Enter your last period, conception or IVF transfer date to see your due date, how many weeks pregnant you are and key prenatal dates.',
  category: 'health',
  icon: 'Baby',
  keywords: [
    'due date calculator',
    'pregnancy due date calculator',
    'pregnancy calculator',
    'how far along am i',
    'how many weeks pregnant am i',
    'pregnancy week calculator',
    'due date calculator by last period',
    'lmp due date calculator',
    'ivf due date calculator',
    'conception date to due date',
    'trimester calculator',
    'when is my baby due',
    'naegele’s rule',
    'pregnancy timeline week by week',
  ],
  intro:
    'Enter your last period, conception date or IVF transfer date to get your due date, how far along you are and the key prenatal dates.',
  howTo: [
    'Under “Calculate from”, choose Last period, Conception date, or IVF transfer (day 3 or day 5).',
    'Pick the date. For Last period, also enter your “Average cycle length (days)” if it isn’t 28.',
  ],
  sections: [
    {
      heading: 'How your due date is calculated',
      body: [
        'Naegele’s rule: your due date is 280 days (40 weeks) after the first day of your last menstrual period (LMP). The “subtract three months, add seven days” shortcut can be off by a few days, so this calculator adds the 280 days directly.',
        'The rule assumes a 28-day cycle. If your cycle is longer or shorter, your due date shifts by the difference.',
        'If you know when you conceived, the due date is 266 days after conception. For IVF, add 263 days to a day-3 embryo transfer or 261 days to a day-5 blastocyst transfer.',
      ],
    },
    {
      heading: 'How far along am I? Weeks and trimesters',
      body: [
        'Pregnancy is counted from the first day of your last period, not from conception, so you are about 4 weeks along when you miss a period. 25 weeks, 6 days means you are in week 26.',
        'Trimesters follow the American College of Obstetricians and Gynecologists (ACOG): the first trimester runs through 13 weeks 6 days, the second from 14 weeks 0 days to 27 weeks 6 days, and the third from 28 weeks until birth.',
      ],
    },
    {
      heading: 'Key prenatal dates week by week',
      body: [
        'The first prenatal visit usually happens around 8 to 10 weeks. Cell-free DNA screening (NIPT) is available from 10 weeks, the nuchal translucency ultrasound is done between 11 and 13 weeks 6 days, and the anatomy scan between 18 and 22 weeks.',
        'Glucose screening for gestational diabetes takes place between 24 and 28 weeks. The CDC recommends a Tdap vaccine during weeks 27 through 36 of every pregnancy, and an RSV vaccine at 32 through 36 weeks if those weeks fall between September and January. The group B strep (GBS) swab is done between 36 weeks 0 days and 37 weeks 6 days.',
        'Most people see their provider every 4 weeks until 28 weeks, every 2 weeks from 28 to 36 weeks, and weekly after that. Your OB-GYN or midwife may schedule things differently, so treat the table as a planning guide.',
      ],
    },
    {
      heading: 'How accurate is a due date?',
      body: [
        'Only about 4% of babies are born on their due date. ACOG defines early term as 37 weeks 0 days through 38 weeks 6 days, full term as 39 weeks 0 days through 40 weeks 6 days, late term as 41 weeks, and post-term as 42 weeks or later. A birth before 37 weeks is preterm.',
      ],
    },
  ],
  faq: [
    {
      q: 'If my last period was May 1, when is my baby due?',
      a: 'With a 28-day cycle, your due date is February 5 of the following year. With a 32-day cycle, it moves to February 9.',
    },
    {
      q: 'How many weeks pregnant am I?',
      a: 'Count the days since the first day of your last period and divide by 7. The calculator shows it as weeks plus days, such as 12 weeks, 3 days.',
    },
    {
      q: 'Why is pregnancy 40 weeks and not 9 months?',
      a: 'The 40 weeks are counted from your last period, about two weeks before conception, and forty weeks is a little over nine calendar months.',
    },
    {
      q: 'Can my due date change?',
      a: 'Yes. If your first-trimester ultrasound differs from your period-based date by more than about 5 to 7 days, your provider will usually change your due date to match the scan.',
    },
  ],
  related: ['ovulation-calculator', 'date-diff', 'bmi-calculator', 'tdee-calculator', 'water-intake', 'countdown-timer'],
  priority: 70,
  updated: '2026-10-29',
});
