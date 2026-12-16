import { defineTool } from '../types';

export default defineTool({
  slug: 'prize-draw',
  name: 'Raffle Generator',
  seoTitle: 'Raffle Generator: Big-Screen Prize Draw for Office Parties',
  description:
    'Free raffle generator for office parties. Paste names and prizes, then run a big-screen prize draw with door prizes, redraws for no-shows and a CSV winner list.',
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
  ],
  intro: 'Paste your guest list and prizes, put the page on the big screen and draw winners one prize at a time.',
  howTo: [
    'Paste one name per line under “Participants” and one prize per line under “Prizes”, with the number of winners at the end, like “Wireless earbuds x2”.',
    'Leave “Each person can win only once” checked if nobody should win twice, then press “Start the draw”; on a projector, press “Full screen”.',
    'Pick the prize, choose “One at a time” or “All at once”, and press “Draw” or Space.',
    'Press “Send winners on WhatsApp” or “Copy link” so everyone can look up their name; “Copy results” and “Download CSV” keep a copy for you.',
  ],
  sections: [
    {
      heading: 'How to run a fair raffle draw',
      body: [
        'The winner is decided the moment the host presses “Draw”; the rolling names are only for show, and reloading mid-animation doesn’t change who won. Put the page on the projector and press the button where everyone can see it.',
        'If two coworkers share a name, add a team or last initial, like “Alex J. (Sales)”. A name pasted twice is skipped while “Ignore duplicate names” stays checked.',
      ],
    },
    {
      heading: 'What order to draw the prizes in',
      body: [
        'List the top prize first: the draw screen opens on the last prize on your list and moves one step up with “Next prize”, or you can click any prize to draw it out of order.',
        'Use “All at once” for a stack of identical door prizes and “One at a time” for the big ones. For a last-minute extra, open “Add a bonus prize” and enter its name and number of winners.',
      ],
    },
    {
      heading: 'When a winner isn’t in the room',
      body: [
        'Settle the rule before the first draw: “must be present to win” is the usual one, though some teams let a coworker collect the prize.',
        'Press “Redraw” under the winner’s name and confirm to draw a replacement from the people who can still win. The original winner is marked absent and left out of later draws, and both the winner list and the CSV keep the record.',
      ],
    },
    {
      heading: 'Where your lists are kept',
      body: [
        'The lists and the winners are stored only on this device. Others see the results only through the winners link you send, which leaves out people who didn’t win or were absent; after a redraw or a new prize, send a new link.',
        'On a shared computer, press “Start over” after the party to clear the winners, then empty the two list boxes.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is the raffle generator really random?',
      a: 'Yes. Every name has the same chance, and there is no setting for weights or hand-picked winners.',
    },
    {
      q: 'Can the same person win twice?',
      a: 'Not by default. Uncheck “Each person can win only once” and a person can win several different prizes, but never the same prize twice.',
    },
    {
      q: 'How do I draw door prizes?',
      a: 'A door prize goes to someone who came, with no ticket to buy, so paste the list of people who checked in rather than the invite list.',
    },
    {
      q: 'Can I use it with numbered raffle tickets?',
      a: 'Yes, enter the ticket numbers instead of names. If people pay for tickets, check your state’s raffle rules first, since many states only allow nonprofits to run paid raffles.',
    },
    {
      q: 'What happens if I close the tab in the middle of the draw?',
      a: 'Open the page again in the same browser on the same device and the draw resumes with every winner intact. A private window forgets everything when it closes, so use a normal window.',
    },
    {
      q: 'How many winners fit in a shared link?',
      a: 'A link holds a couple of hundred winners; for more, use “Copy results”.',
    },
  ],
  related: ['bingo', 'amidakuji', 'random-picker', 'spin-wheel', 'gift-exchange', 'scratch-card', 'ichiban-kuji'],
  priority: 80,
  updated: '2026-12-07',
});
