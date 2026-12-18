import { defineTool } from '../types';

export default defineTool({
  slug: 'friendship-quiz',
  name: 'How Well Do You Know Me?',
  seoTitle: 'How Well Do You Know Me? Free Friendship Quiz Maker',
  description: 'Make a five-question quiz about yourself. Send friends a link, compare their guesses with your answers and take turns on one phone. No sign-up needed.',
  category: 'party',
  icon: 'MessagesSquare',
  keywords: ['friendship quiz','best friend test','BFF challenge','how well do you know me','quiz maker','party game'],
  intro: 'When you text “almost there”, are you at the door or still looking for your keys? Answer five questions and send a link to see who knows you best.',
  howTo: ['Choose a topic and answer five questions about yourself.','Create your quiz and share its link or pass the phone.','Friends guess your answers, see what they missed and can send back their own quiz.'],
  sections: [
    { heading: 'Play in a group chat', body: ['Send everyone the same link and keep the answers quiet until everyone has finished. Compare scores and ask which answer surprised people most.','In the same room? Pass one phone around. Choose “Next player” after each score to clear the guesses.'] },
    { heading: 'What counts as a match?', body: ['Each correct guess earns one point out of five. You can have opposite tastes and still score five. Try the travel questions before your next trip and see who knows where you would splurge.'] },
  ],
  faq: [
    { q: 'Do friends need an account?', a: 'No. Open the shared link or type the six-digit code here.' },
    { q: 'Will I receive everyone’s results?', a: 'Scores stay on the player’s screen. Ask friends to copy their score into the chat.' },
    { q: 'Are my answers private?', a: 'The code and link contain your answers. Anyone who has them can decode them, so share with people you trust.' },
  ],
  related: ['gift-exchange','gift-exchange-game','scratch-card','bingo','spin-wheel'],
  priority: 81,
  ogSize: [1734, 907],
  updated: '2026-12-18',
});
