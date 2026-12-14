import { defineTool } from '../types';

export default defineTool({
  slug: 'gpa-calculator',
  name: 'GPA Calculator',
  seoTitle: 'GPA Calculator – Weighted, Unweighted and Cumulative GPA',
  description:
    'Free GPA calculator for high school and college. Enter letter grades and credits to get your weighted or unweighted GPA, cumulative GPA and the GPA you need.',
  category: 'calc',
  icon: 'GraduationCap',
  keywords: [
    'gpa calculator',
    'weighted gpa calculator',
    'unweighted gpa calculator',
    'cumulative gpa calculator',
    'college gpa calculator',
    'high school gpa calculator',
    'how to calculate gpa',
    'gpa scale',
    '4.0 gpa scale',
    'letter grade to gpa',
    'what gpa do i need',
    'raise my gpa calculator',
    'semester gpa calculator',
    'ap honors weighted gpa',
    'grade point average calculator',
  ],
  intro:
    'Add your classes with a letter grade and credits to see your GPA on the 4.0 scale, weighted for Honors and AP, your new cumulative GPA, and what you need to hit a target.',
  howTo: [
    'For each course, choose a letter grade and enter the credits.',
    'Pick Unweighted (4.0) or Weighted (5.0); in weighted mode, set Type to Honors (+0.5) or AP / IB (+1.0).',
    'Enter your current cumulative GPA and credits completed to see your new overall GPA.',
    'Use What GPA do I need? with a target GPA and your remaining credits.',
  ],
  sections: [
    {
      heading: 'How to calculate your GPA',
      body: [
        'Multiply each grade’s points by the course credits to get quality points, add them up and divide by the total credits.',
        'Example: an A in 3 credits (12), a B+ in 4 (13.2), an A− in 3 (11.1) and a C in 2 (4) give 40.3 ÷ 12 = 3.36.',
        'Pass/fail classes, withdrawals and audits usually don’t count toward GPA, so leave them out.',
      ],
    },
    {
      heading: 'Letter grades on the 4.0 scale',
      body: [
        'A or A+ = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, B− = 2.7, C+ = 2.3, C = 2.0, C− = 1.7, D+ = 1.3, D = 1.0, D− = 0.7 and F = 0. A typical mapping is 93–96 for an A, 90–92 for an A− and 87–89 for a B+, with 60 the lowest passing score.',
        'Some schools give an A+ 4.3 (tick Count A+ as 4.3) or have no plus or minus grades; your transcript or student handbook has the official scale.',
      ],
    },
    {
      heading: 'Weighted vs. unweighted GPA',
      body: [
        'An unweighted GPA uses 0–4.0 for every class. A weighted GPA adds usually 0.5 for Honors and 1.0 for AP, IB or dual-enrollment courses, so an A in AP Biology counts as 5.0; failing grades get no bonus.',
        'Many colleges recalculate GPA with their own rules, so report the GPA your school prints on your transcript.',
      ],
    },
    {
      heading: 'Cumulative GPA and what GPA you need',
      body: [
        'New cumulative GPA = (current GPA × credits completed + this term’s quality points) ÷ new credit total. With a 3.2 over 45 credits and a 3.8 term of 15 credits: (3.2 × 45 + 3.8 × 15) ÷ 60 = 3.35.',
        'Required GPA = (target × total credits − current GPA × completed credits) ÷ remaining credits. A 2.8 after 60 credits aiming for 3.0 after 30 more needs (3.0 × 90 − 2.8 × 60) ÷ 30 = 3.4.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is a 3.5 GPA good?',
      a: 'Yes. A 3.5 unweighted GPA is about an A−/B+ average and above average at most high schools and colleges, though highly selective colleges often expect higher.',
    },
    {
      q: 'How many credits is a high school class?',
      a: 'Many schools count a full-year class as 1 credit and a semester class as 0.5. If every class has the same credit value, you can enter 1 for all of them.',
    },
    {
      q: 'Can I raise my GPA from 2.5 to 3.0 in one semester?',
      a: 'Only with few credits so far: with 15 credits at 2.5, a 3.5 over the next 15 gets you to 3.0, but with 60 credits even a 4.0 over 15 more only reaches 2.8.',
    },
    {
      q: 'Do failed or retaken classes count?',
      a: 'An F counts as 0 points with full credits. Many colleges replace or average a retaken grade, so check your registrar’s repeat policy.',
    },
  ],
  related: ['fraction-calculator', 'tip-calculator', 'sales-tax-calculator', 'time-card-calculator', 'word-counter'],
  priority: 78,
  updated: '2026-10-29',
});
