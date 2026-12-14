import { defineTool } from '../types';

export default defineTool({
  slug: 'exchange-rate',
  name: 'Currency Converter',
  seoTitle: 'Currency Converter: Daily Exchange Rates for USD, EUR, GBP, MXN',
  description:
    'Free currency converter with daily mid-market exchange rates. Convert US dollars to euros, pounds, pesos, yen and 25+ currencies, with a quick conversion table.',
  category: 'finance',
  icon: 'ArrowLeftRight',
  keywords: [
    'currency converter',
    'exchange rate',
    'exchange rate calculator',
    'money converter',
    'usd to eur',
    'dollar to euro',
    'euro to dollar',
    'usd to gbp',
    'pound to dollar',
    'dollar to peso',
    'usd to mxn',
    'usd to cad',
    'dollar to yen',
    'usd to inr',
    'foreign currency converter',
    'mid-market exchange rate',
  ],
  intro: 'Type an amount and pick two currencies to convert at today’s mid-market rate.',
  howTo: [
    'Enter the amount you want to convert.',
    'Choose the currency you have in “From” and the one you want in “To”; the swap button reverses them.',
    'The quick conversion table lists common amounts such as 1, 10, 100 and 1,000.',
  ],
  sections: [
    {
      heading: 'How currency conversion works',
      body: [
        'If 1 USD = 0.90 EUR, then $500 converts to 500 × 0.90 = €450; going the other way you divide, so €100 is 100 ÷ 0.90 ≈ $111.11. Rates between two non-dollar currencies, such as euros to yen, are cross rates.',
      ],
    },
    {
      heading: 'Mid-market rate vs. the rate you actually get',
      body: [
        'The mid-market rate is the midpoint between the buy and sell prices banks trade at with each other, and it is what this tool shows.',
        'Banks, airport kiosks, card networks and transfer services add a spread on top, and some charge a fixed fee. Convert the same amount here and compare with their quote: the gap is the markup you pay.',
      ],
    },
    {
      heading: 'Tips for spending money abroad',
      body: [
        'Many US cards add a foreign transaction fee of up to 3%, while cards marketed for travel often have none.',
        'When a card terminal or ATM abroad offers to charge you in US dollars, decline and pay in the local currency; this dynamic currency conversion usually uses a much worse rate. For cash, a debit card at a local bank ATM is usually cheaper than exchanging dollars before you leave.',
      ],
    },
  ],
  faq: [
    {
      q: 'What exchange rate does this converter use?',
      a: 'Daily mid-market reference rates from ExchangeRate-API, without the markup banks or card networks add.',
    },
    {
      q: 'How often are the rates updated?',
      a: 'Once a day. The time of the last update is shown under the result, in your own time zone.',
    },
    {
      q: 'Is it accurate enough for wire transfers or invoices?',
      a: 'Use it as a reference. For a transfer or a contract, the rate that counts is the one your bank or payment service quotes at the moment you send the money.',
    },
  ],
  related: ['japan-tax-refund', 'percentage-calculator', 'unit-converter', 'split-bill', 'compound-interest', 'calculator'],
  priority: 96,
  updated: '2026-10-29',
});
