import { defineTool } from '../types';

export default defineTool({
  slug: 'mic-test',
  name: 'Mic Test',
  seoTitle: 'Mic Test: Check if Your Microphone Is Working Online',
  description:
    'Free online mic test. See a live level meter and waveform, record 5 seconds to play back, and fix a blocked or silent mic on Windows, Mac, iPhone or Android.',
  category: 'test',
  icon: 'Mic',
  keywords: [
    'mic test',
    'microphone test',
    'online mic test',
    'test my mic',
    'mic checker',
    'is my mic working',
    'microphone test online',
    'mic test with playback',
    'headset mic test',
    'airpods mic test',
    'zoom mic test',
    'discord mic test',
    'mic not working',
    'microphone volume test',
  ],
  intro:
    'Check that your microphone works before a Zoom, Teams or Discord call, and record a short clip to hear exactly what others will hear.',
  howTo: [
    'Press “Test my microphone” and choose Allow when your browser asks.',
    'Speak normally and aim for “Your microphone is working”.',
    'If you have several mics (built-in, headset, USB), pick one under “Input device”.',
    'Press “Record 5 seconds and play back” to hear yourself.',
  ],
  sections: [
    {
      heading: 'Reading the level meter',
      body: [
        'Levels are in dBFS, where 0 dB is the loudest a digital signal can be. Normal speech at arm’s length usually sits around −30 to −15 dBFS; below −55 dBFS counts as silent, and above −6 dBFS your voice is likely to clip.',
        'For podcasts and voiceovers, many people target peaks around −12 to −6 dBFS.',
      ],
    },
    {
      heading: 'Mic not working? Check these first',
      body: [
        'If access was blocked, the browser or the operating system is denying permission. On Windows 11, open Settings > Privacy & security > Microphone and turn on both “Microphone access” and “Let desktop apps access your microphone”; on a Mac, open System Settings > Privacy & Security > Microphone and turn on your browser.',
        'If the meter doesn’t move, the wrong input is selected: pick the right one in “Input device”, and check Settings > System > Sound > Input on Windows or System Settings > Sound > Input on a Mac. Also look for a mute switch on the headset cable or the mic itself.',
      ],
    },
    {
      heading: 'Noise suppression, echo cancellation and auto gain',
      body: [
        'Browsers apply the same noise suppression, echo cancellation and automatic gain control that video calls use, so your voice may sound slightly different from a raw recording.',
        'Tick “Turn off noise suppression, echo cancellation and auto gain” to hear the raw input, for example to judge a new USB or XLR microphone or to set gain for streaming in OBS.',
      ],
    },
    {
      heading: 'Bluetooth headsets and AirPods',
      body: [
        'When a Bluetooth headset uses its microphone, most systems switch it from the music profile (A2DP) to the hands-free profile (HFP), so both your voice and what you hear drop to phone-call quality. This is normal.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I know if my mic is working?',
      a: 'If the level meter moves and the verdict says your microphone is working, it is picking up sound. Record a 5-second clip to check the quality too.',
    },
    {
      q: 'Why does it say microphone access was blocked?',
      a: 'You or your system denied permission. Follow the steps shown under the error, then reload; on Windows 11 and macOS, the system privacy settings can block the browser even when the site is allowed.',
    },
    {
      q: 'The meter moves, but people can’t hear me on Zoom or Teams.',
      a: 'Your microphone works, so the problem is in the app: choose the same microphone in its audio settings and make sure you aren’t muted.',
    },
    {
      q: 'Why does my recording sound quiet or muffled?',
      a: 'Move closer, raise the input volume in your system sound settings and don’t cover the mic. A wired or USB mic sounds clearer than a Bluetooth headset.',
    },
    {
      q: 'Can I test my mic on an iPhone or Android phone?',
      a: 'Yes, in Safari or Chrome. In-app browsers inside Instagram, Facebook or TikTok often can’t use the microphone.',
    },
    {
      q: 'Is my voice recorded or uploaded?',
      a: 'No. Audio is never uploaded, and the 5-second clip stays on your device unless you download it.',
    },
  ],
  related: ['webcam-test', 'keyboard-tester', 'screen-test', 'decibel-meter', 'typing-test'],
  priority: 65,
  updated: '2026-10-29',
});
