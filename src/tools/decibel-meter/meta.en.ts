import { defineTool } from '../types';

export default defineTool({
  slug: 'decibel-meter',
  name: 'Decibel Meter',
  seoTitle: 'Decibel Meter Online: Free Noise Level Meter and Scream Meter',
  description:
    'Free online decibel meter: use your phone or computer mic to check noise levels in dB(A), with min, average and max, a live 60-second graph and a scream meter.',
  category: 'test',
  icon: 'AudioLines',
  keywords: [
    'decibel meter',
    'decibel meter online',
    'noise level meter',
    'sound level meter',
    'db meter',
    'scream meter',
    'how loud is it',
    'noise meter app',
    'measure decibels with phone',
    'decibel test',
  ],
  intro: 'Find out how loud it is around you with your phone or computer microphone, then try the scream challenge.',
  howTo: [
    'Press “Start measuring” and allow microphone access when your browser asks.',
    'If you have a real sound level meter, enter its reading under “Settings and calibration” and press “Calibrate”.',
    'To watch noise for a while, press “Full screen” and leave your phone on the desk; the screen stays on.',
    'For the scream challenge, press “Start the challenge”, wait for the countdown and shout for 3 seconds.',
  ],
  sections: [
    {
      heading: 'What a decibel is, and why +10 dB sounds twice as loud',
      body: [
        'The decibel is a logarithmic unit, and 0 dB means the threshold of hearing, not silence. Every 10 dB step is 10 times the sound intensity and sounds about twice as loud, so 80 dB traffic carries 100 times the energy of a 60 dB conversation and sounds about four times as loud.',
        'Two equally noisy machines together are only about 3 dB louder than one, and doubling your distance from a source in open space drops the level by about 6 dB.',
        'Most noise figures are A-weighted, written dB(A), to match how our ears hear. The average is an energy average (Leq): half the time at 60 dB and half at 80 dB averages 77 dB, not 70 dB.',
      ],
    },
    {
      heading: 'How accurate is a phone or browser decibel meter?',
      body: [
        'Mic sensitivity differs between phones and laptops, and the input volume, the mic’s direction and even a phone case shift the reading, so this tool shows an estimate. Very loud sounds can exceed what the mic can handle, and the reading then stops climbing.',
        'To get close to a real instrument, put your phone next to a sound level meter set to A-weighting, aim both at the same steady sound such as a fan, then enter the meter’s value and press “Calibrate”. A calibration only holds for the same device, browser and input volume.',
      ],
    },
    {
      heading: 'Protecting your hearing',
      body: [
        'NIOSH in the US recommends limiting exposure to an average of 85 dB(A) over 8 hours and halving the time for every 3 dB more: about 4 hours at 88 dB, 2 hours at 91 dB, 1 hour at 94 dB and only 15 minutes at 100 dB.',
        'Ringing ears or muffled hearing after a concert are signs you had too much; if they don’t go away, see a doctor or an audiologist. Never shout into someone’s ear during the scream challenge.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I use my phone as a decibel meter?',
      a: 'Yes, for a rough idea of how loud it is. Use a certified sound level meter for workplace safety or official noise measurements.',
    },
    {
      q: 'Why does it read differently from another app or meter?',
      a: 'Each app uses its own offset and may use A-weighting or none, Fast or Slow. Match the settings first, then use “Calibrate” to line it up with the meter you trust.',
    },
    {
      q: 'Should I use dB(A) or dB(Z)? Fast or Slow?',
      a: 'Use dB(A) for everyday noise and hearing protection, and dB(Z) to see low-frequency rumble. Use Fast (125 ms) for voices and shouts, and Slow (1 s) for steady noise like traffic.',
    },
    {
      q: 'How is the scream challenge scored?',
      a: 'After the countdown the meter listens for 3 seconds, and your rank comes from the highest Fast-weighted level in that window.',
    },
    {
      q: 'Does it work on iPhone?',
      a: 'Yes, in Safari or Chrome. In-app browsers such as Instagram or Facebook often block the mic, so open the page in your regular browser.',
    },
    {
      q: 'Is my audio recorded or uploaded?',
      a: 'No. Nothing is recorded, saved or uploaded.',
    },
  ],
  related: ['mic-test', 'reaction-test', 'cps-test', 'screen-test', 'stopwatch'],
  priority: 50,
  updated: '2026-11-04',
});
