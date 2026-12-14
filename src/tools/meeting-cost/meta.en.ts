import { defineTool } from '../types';

export default defineTool({
  slug: 'meeting-cost',
  name: 'Meeting Cost Calculator',
  seoTitle: 'Meeting Cost Calculator: Live Timer for What Your Meeting Costs',
  description:
    'Meeting cost calculator with a live timer. Enter attendees and salaries, watch the cost tick up as you talk, and see what a weekly meeting costs per year.',
  category: 'work',
  icon: 'Flame',
  keywords: [
    'meeting cost calculator',
    'meeting cost timer',
    'cost of a meeting',
    'how much does this meeting cost',
    'meeting cost per hour',
    'meeting cost ticker',
    'cost of meetings calculator',
    'stand-up meeting cost',
  ],
  intro:
    'Add the people in the room and their pay, press start and watch the cost climb by the second, or work out what a recurring meeting costs over a year.',
  howTo: [
    'Pick “Quick estimate” and enter the number of attendees and their average salary (annual, monthly or hourly); switch to “By role” if pay differs a lot.',
    'Check the currency, working days per month and hours per day; raise the “Overhead multiplier” to include payroll taxes and benefits.',
    'Press “Start meeting”: the big number is what the meeting has cost so far. Pause, resume or reset at any time.',
    'Under “Plan ahead”, enter the length and frequency to see the cost per meeting, per month and per year.',
  ],
  sections: [
    {
      heading: 'How meeting cost is calculated',
      body: [
        'Each attendee’s hourly rate is monthly pay ÷ (working days × hours per day); annual salaries are divided by 12 first. Add up everyone’s rate for the cost per hour, then multiply by the time spent.',
        'With 22 working days of 8 hours, a month has 176 paid hours, so an annual salary of $84,480 is $40 an hour. Eight people at that rate cost $320 an hour, and a one-hour weekly meeting held 52 times a year costs $16,640 in salary alone.',
        'Raise the overhead multiplier to include payroll taxes, benefits, equipment and office space; at 1.3 the same meeting costs $416 an hour.',
      ],
    },
    {
      heading: 'Why a daily stand-up can cost more than a weekly hour',
      body: [
        'The same eight people in a 15-minute daily stand-up cost $80 a meeting, or $21,120 over 264 working days, more than the one-hour weekly meeting. Recurring meetings are the first place to look.',
        'Cutting the weekly hour to 45 minutes saves $4,160 a year.',
      ],
    },
    {
      heading: 'Ways to make meetings cheaper',
      body: [
        'Decide what the meeting needs to settle and send the agenda beforehand; status updates often work just as well as a written note.',
        'Invite only the people who need to speak or decide, and default to 25 or 50 minutes to leave a buffer before the next one.',
      ],
    },
  ],
  faq: [
    {
      q: 'What overhead multiplier should I use?',
      a: 'Use 1 to count salary only, and raise it to estimate the full cost of employing people. The ratio varies a lot between companies, so ask finance or HR for a rough number.',
    },
    {
      q: 'What if someone joins late or leaves early?',
      a: 'Change the headcount or add a row while the meter runs; the new number applies from that moment and the cost so far stays as it is.',
    },
    {
      q: 'Does the timer keep running if I switch tabs or reload?',
      a: 'Yes. Switching tabs, locking your phone or reloading the page does not lose any time; it only stops when you press Pause.',
    },
    {
      q: 'Can I show it on a conference room screen?',
      a: 'Yes. Full screen shows only the big number, the meeting time and the buttons, and the screen stays awake. Space starts or pauses, and Esc exits.',
    },
  ],
  related: ['salary-per-second', 'stopwatch', 'countdown-timer', 'pomodoro', 'time-card-calculator', 'split-bill'],
  priority: 50,
  updated: '2026-11-04',
});
