import { defineTool } from '../types';

export default defineTool({
  slug: 'webcam-test',
  name: 'Webcam Test',
  seoTitle: 'Webcam Test: Check Your Camera, Resolution and FPS Online',
  description:
    'Free online webcam test. See its real resolution, aspect ratio and frame rate, take a snapshot, and fix a blocked camera on Windows or Mac.',
  category: 'test',
  icon: 'Webcam',
  keywords: [
    'webcam test',
    'camera test',
    'test my webcam',
    'online webcam test',
    'webcam check',
    'is my webcam working',
    'webcam resolution test',
    'webcam fps test',
    'camera test online',
    'laptop camera test',
    'webcam mirror',
    'zoom camera test',
    'webcam not working',
    'test camera on computer',
  ],
  intro: 'Make sure your camera works before a video call or interview: see a live preview with the real resolution and frame rate your webcam delivers, and take a snapshot.',
  howTo: [
    'Press “Test my webcam” and choose Allow when the browser asks to use your camera.',
    'If you have more than one camera, choose it under “Camera”.',
    'Pick a “Requested resolution” (480p to 4K) and compare it with the “Actual resolution”.',
    'Press “Take photo” to save a PNG snapshot, and “Turn off camera” when you are done.',
  ],
  sections: [
    {
      heading: 'Resolution and frame rate, explained',
      body: [
        'The camera delivers the closest mode it supports, so “Actual resolution” can be lower than what you requested: many built-in laptop webcams top out at 720p (1280 × 720), while external webcams such as the Logitech C920 deliver 1080p (1920 × 1080).',
        'Most webcams run at 30 fps. If the measured frame rate drops to 15 fps or lower, the room is usually too dark; add light in front of you, not behind you.',
      ],
    },
    {
      heading: 'Why is my webcam mirrored?',
      body: [
        'The preview is mirrored by default, like a mirror, but people on a Zoom, Teams or Google Meet call see the unmirrored image. Untick “Mirror preview” to see what others see; snapshots are saved the way the preview is shown.',
      ],
    },
    {
      heading: 'Webcam not working? Check these first',
      body: [
        'If access is blocked, check the browser’s site permission and the operating system. On Windows 11, open Settings > Privacy & security > Camera and turn on both “Camera access” and “Let desktop apps access your camera”. On a Mac, open System Settings > Privacy & Security > Camera and turn on your browser.',
      ],
    },
    {
      heading: 'Look better on video calls',
      body: [
        'Put the camera at eye level, about an arm’s length away, and face a window or a lamp; avoid a bright window behind you. Wipe the lens: a fingerprint is the most common cause of a hazy picture.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why does it say the camera is in use or couldn’t start?',
      a: 'Another app is using the camera, or the driver has crashed. Close video apps such as Zoom, Teams or OBS, then press Start again; if it still fails, reconnect an external webcam or restart the computer.',
    },
    {
      q: 'Why is the picture black?',
      a: 'Usually a closed privacy shutter, a camera disable key (often F8 or F10), or another app holding the camera. Check the shutter on the bezel or webcam and the camera key on your keyboard.',
    },
    {
      q: 'Why is my webcam quality worse than advertised?',
      a: 'The camera may not support the requested resolution, or a dark room is lowering frame rate and detail. Compare “Actual resolution” with “Camera maximum”, add light, and use a USB 3 port for 4K webcams.',
    },
    {
      q: 'Can I test the camera on my iPhone or Android phone?',
      a: 'Yes. Open the page in Safari or Chrome, allow camera access, and choose the front or rear camera in the “Camera” menu.',
    },
    {
      q: 'Is my video recorded or uploaded?',
      a: 'No. The video is shown only in your browser and is never recorded or sent anywhere.',
    },
  ],
  related: ['mic-test', 'screen-test', 'keyboard-tester', 'decibel-meter', 'image-compressor'],
  priority: 65,
  updated: '2026-10-29',
});
