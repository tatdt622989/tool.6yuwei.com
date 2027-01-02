import { defineTool } from '../types';

export default defineTool({
  slug: 'prize-draw',
  name: 'Raffle Generator',
  seoTitle: 'Raffle Generator: Big-Screen Prize Draw for Office Parties',
  description:
    'Free raffle generator for office parties. Paste names and prizes, draw on the big screen, and let a 3D raffle ball machine reveal the grand prize winner.',
  category: 'party',
  icon: 'Trophy',
  keywords: [
    'raffle generator',
    'prize draw generator',
    'door prize generator',
    'random raffle picker',
    'raffle winner picker',
    'office party raffle',
    'holiday party prize draw',
    'online raffle drawing',
    'raffle ball machine online',
    'prize draw machine',
    'company party raffle draw',
  ],
  intro: 'Paste your guest list and prizes, put the page on the big screen, and let a 3D ball machine reveal the big winners.',
  howTo: [
    'Paste one name or ticket number per line under “Participants” and one prize per line under “Prizes”, with the number of winners at the end, like “Wireless earbuds x2”. Choose “3D ball machine” for any prize that deserves it.',
    'Press “Start the draw”, go “Full screen” on the projector, choose “One at a time” or “All at once”, and press “Draw” or Space.',
    'Press “Send winners on WhatsApp” or “Copy link” so everyone can look up their name; “Copy results” and “Download CSV” keep a copy for you.',
  ],
  sections: [
    {
      heading: 'Prize order, and when to use the ball machine',
      body: [
        'List the top prize first: the draw screen opens on the last prize on your list and works its way up, or you can click any prize to draw it out of order. Rolling names with “All at once” gets through a stack of door prizes quickly, so save the ball machine for the big ones, and try it with sample names on the computer you’ll use at the party. For a last-minute extra, open “Add a bonus prize”.',
      ],
    },
    {
      heading: 'When a winner isn’t in the room',
      body: [
        'Settle the rule before the first draw: “must be present to win” is the usual one, though some teams let a coworker collect the prize. Press “Redraw” under the winner’s name and confirm to draw a replacement from the people who can still win. The original winner is marked absent and left out of later draws, and both the winner list and the CSV keep the record.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is the raffle generator really random?',
      a: 'Yes. Every name has the same chance, and there is no setting for weights or hand-picked winners. The winner is decided the moment you press “Draw”; the rolling names and the balls only show it, so skipping the animation or reloading the page changes nothing.',
    },
    {
      q: 'Can I use it with numbered raffle tickets?',
      a: 'Yes, enter the ticket numbers instead of names, and they are printed on the balls too. If people pay for tickets, check your state’s raffle rules first, since many states only allow nonprofits to run paid raffles.',
    },
    {
      q: 'What happens if I close the tab in the middle of the draw?',
      a: 'Open the page again in the same browser on the same device and the draw resumes with every winner intact. A private window forgets everything when it closes, so use a normal window.',
    },
    {
      q: 'Who can see my lists, and how many winners fit in a link?',
      a: 'The lists stay on your device. Other people see only the winners, and only if you send them the link. A link holds a couple of hundred winners; for more, use “Copy results”.',
    },
  ],
  related: ['bingo', 'amidakuji', 'random-picker', 'spin-wheel', 'gift-exchange', 'scratch-card', 'ichiban-kuji'],
  priority: 80,
  updated: '2027-01-01',
});
