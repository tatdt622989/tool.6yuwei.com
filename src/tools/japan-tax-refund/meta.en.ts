import { defineTool } from '../types';

export default defineTool({
  slug: 'japan-tax-refund',
  name: 'Japan Tax Refund Calculator',
  seoTitle: 'Japan Tax Refund Calculator: ¥5,000 Minimum and 90-Day Deadline',
  description:
    'Work out your Japan tax-free shopping refund under the new system from November 2026: enter each receipt, check the ¥5,000 minimum and 90-day deadline, and see it in your currency.',
  category: 'calc',
  icon: 'ReceiptJapaneseYen',
  keywords: [
    'japan tax refund calculator',
    'japan tax free calculator',
    'japan tax refund',
    'japan tax free minimum purchase',
    'japan tax free 5000 yen',
    'japan tax refund new system 2026',
    'japan consumption tax refund tourist',
    'how much tax refund in japan',
  ],
  intro:
    'Enter what you spent at each store in Japan to see your consumption tax refund under the system that started in November 2026, which receipts fall short of the ¥5,000 minimum, and the customs deadline.',
  howTo: [
    'Add one receipt per checkout: the "Purchase date" and the tax-included amounts for "General goods (10%)" and "Food and drink (8%)".',
    'Use "Add receipt" for each separate checkout.',
    'Enter your departure date and any refund fee, and pick the currency to show.',
  ],
  sections: [
    {
      heading: 'How the new refund system works',
      body: [
        'Since 1 November 2026 you pay the full tax-inclusive price at the store. When you leave Japan, customs confirms you are taking the goods with you, and the store or its refund company then pays back the consumption tax.',
        'Get the customs check before you check in your bags, at a tax-free kiosk in the departure lobby or, at some airports, through Visit Japan Web. Once your bags are checked in, it is too late.',
      ],
    },
    {
      heading: 'How much tax you get back',
      body: [
        'The refund is the tax inside the price, not 10% of the price: general goods return the tax-included price × 10/110 (about 9.09%), and food and non-alcoholic drinks × 8/108 (about 7.4%).',
        'For example, cosmetics for ¥11,000 including tax get ¥1,000 back, and snacks for ¥5,400 get ¥400 back.',
      ],
    },
    {
      heading: 'The ¥5,000 minimum',
      body: [
        'You need ¥5,000 or more before tax at one store on one day, with general goods and food added together. That is ¥5,500 including tax for general goods only, or ¥5,400 for food only.',
        'Department stores and malls with a tax-free procedure counter that handles several shops can add up your same-day purchases there.',
      ],
    },
    {
      heading: 'The 90-day deadline',
      body: [
        'Customs must confirm the goods within 90 days of the purchase date, counted from the next day according to the National Tax Agency. Goods bought on 15 December 2026 must be confirmed by 15 March 2027.',
        'Customs checks each receipt as a whole, so if one item from a receipt is missing, the whole receipt loses its refund.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are there fees with the new refund system?',
      a: 'The government charges nothing, but the store\'s refund agent may take a fee. The Japan Tourism Agency\'s FAQ says there is no rule on who pays it, travelers usually pay it in other countries, and rates differ, so ask the store at checkout.',
    },
    {
      q: 'I bought something in late October 2026. Do I get a refund?',
      a: 'No. Purchases on or before 31 October 2026 follow the old system, so they were already tax-free at the till. Customs still checks those goods when you leave.',
    },
    {
      q: 'How accurate is this calculator?',
      a: 'It estimates the tax per receipt, rounding each rate down to the yen. The store and its refund agent decide the final refund, the fee and the exchange rate you receive.',
    },
  ],
  related: ['exchange-rate', 'sales-tax-calculator', 'discount-calculator', 'split-bill', 'timezone-converter'],
  blogPosts: [
    {
      title: 'Japan Tax-Free Shopping 2026: How the New Refund System Works, With Kiosk Locations at 8 Airports',
      url: 'https://blog.6yuwei.com/en/2026/11/05/japan-tax-free-refund-method-guide-2026/',
    },
  ],
  priority: 70,
  updated: '2026-11-06',
});
