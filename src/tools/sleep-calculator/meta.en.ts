import { defineTool } from '../types';

export default defineTool({
  slug: 'sleep-calculator',
  name: 'Sleep Calculator',
  seoTitle: 'Sleep Calculator: What Time Should I Go to Bed? (Sleep Cycles)',
  description:
    'Free sleep cycle calculator. Enter your wake-up time to see when to go to bed for full 90-minute sleep cycles, or enter a bedtime to see when to set your alarm.',
  category: 'health',
  icon: 'BedDouble',
  keywords: [
    'sleep calculator',
    'sleep cycle calculator',
    'bedtime calculator',
    'what time should i go to bed',
    'when should i go to bed',
    'wake up time calculator',
    'what time should i wake up',
    'if i go to bed now when should i wake up',
    '90 minute sleep cycle',
    'how many sleep cycles do i need',
    'how much sleep do i need',
    'what time should i go to bed if i wake up at 7',
  ],
  intro: 'Enter the time you need to get up and see when to go to bed so your alarm lands near the end of a sleep cycle, or start from your bedtime to set the alarm.',
  howTo: [
    'Choose “I wake up at” and enter your wake-up time.',
    'Already have a bedtime in mind? Enter it under “Bedtime (optional)” to see how many full cycles fit.',
    'Heading to bed right now? Switch to “I go to bed at”, tap Now, and pick a wake-up time for your alarm.',
    'If 15 minutes to fall asleep or 90-minute cycles don’t fit you, change them under Settings.',
  ],
  sections: [
    {
      heading: 'What is a sleep cycle?',
      body: [
        'Sleep loops through light sleep (N1), N2, deep sleep (N3) and REM. One pass is a sleep cycle: about 90 minutes on average in adults, four to six a night. Cycle length varies, so treat the times here as estimates.',
      ],
    },
    {
      heading: 'Why waking at the end of a cycle can feel easier',
      body: [
        'The groggy feeling right after you wake up is called sleep inertia and usually wears off within about 15 to 30 minutes. It tends to be stronger when you are woken from deep (N3) sleep, so waking near the end of a cycle often feels easier.',
        'Planning sleep in multiples of 90 minutes is a rule of thumb, not a precise formula. Getting enough sleep and keeping a regular bedtime and wake-up time matter more than hitting an exact number of cycles.',
      ],
    },
    {
      heading: 'How much sleep do you need?',
      body: [
        'The American Academy of Sleep Medicine (AASM) and the CDC recommend at least 7 hours a night for adults 18 to 60. The National Sleep Foundation suggests 7 to 9 hours for adults and 7 to 8 hours for people 65 and older. Teens 13 to 18 need 8 to 10 hours, and children 6 to 12 need 9 to 12 hours.',
        'Five cycles (7.5 hours) and six (9 hours) are inside the adult range, so the calculator marks them Recommended. Four cycles (6 hours) and three (4.5 hours) are for an occasional short night, not every night.',
        'If you still feel very sleepy during the day after 7 to 9 hours, snore loudly, have been told you stop breathing in your sleep, or often lie awake at night, talk to a doctor or a sleep specialist about insomnia or sleep apnea.',
      ],
    },
  ],
  faq: [
    {
      q: 'What time should I go to bed if I wake up at 7 AM?',
      a: 'With 15 minutes to fall asleep and 90-minute cycles, go to bed at 9:45 PM for six cycles (9 hours) or 11:15 PM for five cycles (7.5 hours). 12:45 AM and 2:15 AM also line up with a cycle but are too short for most adults.',
    },
    {
      q: 'I go to bed at 11 PM and wake up at 7 AM. How many cycles is that?',
      a: 'With about 15 minutes to fall asleep, that is 7 hours 45 minutes: five full cycles plus 15 minutes, so the alarm goes off early in the sixth cycle. Going to bed at 11:15 PM (five cycles) or 9:45 PM (six cycles) lines the alarm up with the end of a cycle.',
    },
    {
      q: 'Is a sleep cycle always 90 minutes?',
      a: 'No. Ninety minutes is an adult average; real cycles run roughly 70 to 120 minutes. If 90-minute timing still leaves you groggy, try 80 or 100 minutes in Settings, or focus on getting enough total sleep.',
    },
    {
      q: 'How long does it take to fall asleep?',
      a: 'For most people about 10 to 20 minutes, so the calculator uses 15 by default. If it regularly takes you more than 30 minutes, it is worth mentioning to a doctor.',
    },
    {
      q: 'If I wake up at the end of a cycle, is 6 hours of sleep enough?',
      a: 'No. Waking at the end of a cycle may help you feel less groggy, but four cycles (6 hours) is still less than the 7 hours most adults need.',
    },
    {
      q: 'How long should a nap be?',
      a: 'A nap of 10 to 20 minutes usually keeps you in light sleep, so you wake up alert; 30 minutes or more can reach deep sleep and leave you groggy. Nap before about 3 PM.',
    },
  ],
  related: ['water-intake', 'pomodoro', 'tdee-calculator', 'bmi-calculator'],
  priority: 56,
  updated: '2026-11-27',
});
