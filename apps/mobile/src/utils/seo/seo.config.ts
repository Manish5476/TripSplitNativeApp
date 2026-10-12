import { config } from '../../config';

export const SITE_URL = (config.SITE_URL || 'https://www.wakeru.net').replace(
  /\/+$/,
  '',
);

export const SEO_CONFIG = {
  siteName: config.APP_NAME || 'Wakeru Split',
  siteUrl: SITE_URL,
  brandTagline:
    config.APP_TAGLINE || 'Smart Group Travel & Expense Splitting App',
  defaultTitle: `${config.APP_NAME || 'Wakeru Split'} — ${config.APP_TAGLINE || 'Smart Group Travel & Expense Splitting App'}`,
  defaultDescription:
    config.APP_DESCRIPTION ||
    'Wakeru Split (wakeru.net) is the free app to split bills and group travel expenses with friends. Track multi-currency spending with live FX rates, scan receipts with AI, and settle debts instantly in one tap.',
  defaultOgImage: `${SITE_URL}/og-image.png`,
  twitterHandle: '@wakeruapp',
  themeColor: '#020617',
  locale: 'en_US',
  type: 'website',
} as const;

export interface PageSeoMetadata {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: 'website' | 'article';
}

export const PUBLIC_ROUTES_SEO: Record<string, PageSeoMetadata> = {
  home: {
    title: 'TripSplit — Travel Together. Track Everything. Split Fairly.',
    description:
      'Plan group trips, track shared travel expenses in 150+ currencies with live FX, scan receipts with AI, and settle debts without spreadsheet chaos.',
    path: '/',
    keywords: [
      'TripSplit',
      'trip expense splitting',
      'split travel expenses',
      'travel expense tracker',
      'group trip expenses',
      'split bills with friends',
      'trip planner',
      'settle travel expenses',
      'multi currency bill split',
      'debt simplification',
    ],
  },
  features: {
    title: 'Wakeru Features — AI Receipt Scanner, Multi-Currency & Settlements',
    description:
      'Explore Wakeru features: AI receipt scanner, live FX currency conversion for 150+ currencies, automatic debt simplification, offline expense logging, and instant group settlements.',
    path: '/features',
    keywords: [
      'Wakeru',
      'wakeru',
      'wakeru features',
      'wakeru app features',
      'AI receipt scanner travel app',
      'multi currency bill split features',
      'auto debt simplification app',
      'offline travel expense app',
      'group bill splitting features',
    ],
  },
  howItWorks: {
    title: 'How Wakeru Works — Split Group Travel Costs in 4 Easy Steps',
    description:
      'See how Wakeru works: create a trip, log expenses in any currency, let Wakeru itemize and split costs fairly, then settle with one tap.',
    path: '/how-it-works',
    keywords: [
      'Wakeru',
      'how Wakeru works',
      'how to split trip expenses with friends',
      'how to divide group travel expenses',
      'group expense splitting guide',
    ],
  },
  expenseSplitting: {
    title:
      'Wakeru Expense Splitting — Split Bills Equally, Unequally or by Item',
    description:
      'Split group expenses your way with Wakeru: equally, by percentage, exact shares, or line-by-line from AI-scanned receipts. Fair and transparent for everyone.',
    path: '/expense-splitting',
    keywords: [
      'Wakeru',
      'wakeru expense splitting',
      'split expenses equally',
      'split bill by percentage',
      'itemized receipt split',
      'group expense divider',
    ],
  },
  tripExpenses: {
    title: 'Wakeru Trip Expense Tracker — Multi-Currency Travel Budgeting',
    description:
      'Track every travel cost across 150+ currencies with live FX rates. Log hotel stays, flights, meals, and adventures. Wakeru keeps your trip budget organized.',
    path: '/trip-expenses',
    keywords: [
      'Wakeru',
      'wakeru trip expenses',
      'trip expense tracker',
      'travel expense splitter',
      'multi currency trip expenses',
      'group trip cost tracker',
    ],
  },
  pricing: {
    title: 'Wakeru Pricing — Free Group Trip & Expense Splitter',
    description:
      'Wakeru is completely free for unlimited groups, trips, and expenses. Simple, honest pricing with zero hidden fees.',
    path: '/pricing',
    keywords: [
      'Wakeru',
      'wakeru pricing',
      'free expense splitter',
      'travel expense app cost',
      'group expense app free',
    ],
  },
  faq: {
    title: 'Wakeru FAQ — Group Travel & Expense Splitting Questions Answered',
    description:
      'Get answers to common questions about Wakeru: multi-currency expense splitting, AI receipt scanning, offline mode, smart settlements, and security.',
    path: '/faq',
    keywords: [
      'Wakeru',
      'wakeru FAQ',
      'wakeru help',
      'group expense splitting questions',
    ],
  },
  privacyPolicy: {
    title: 'Wakeru Privacy Policy — How We Protect Your Data',
    description:
      'Wakeru privacy policy. Learn how we protect your personal account and financial data. We never sell your personal information.',
    path: '/privacy-policy',
    keywords: ['Wakeru', 'Wakeru privacy policy', 'expense app data privacy'],
  },
  terms: {
    title: 'Wakeru Terms of Service',
    description:
      'Terms of service governing use of the Wakeru travel expense splitting and group trip management platform.',
    path: '/terms',
    keywords: ['Wakeru', 'Wakeru terms of service', 'expense app terms'],
  },
  about: {
    title: 'About Wakeru — Built for Group Travel, Not Spreadsheets',
    description:
      'Wakeru was built so splitting costs on a group trip never ruins the fun. Learn about our mission and the team behind the travel expense platform.',
    path: '/about',
    keywords: [
      'Wakeru',
      'about Wakeru',
      'wakeru story',
      'wakeru team',
      'group travel expense company',
    ],
  },
  download: {
    title: 'Download Wakeru — Group Travel Expense Splitter for iOS & Android',
    description:
      'Download Wakeru free on iOS and Android. Split travel expenses, track group spending, scan receipts, and settle debts with your crew anywhere in the world.',
    path: '/download',
    keywords: [
      'Wakeru',
      'download Wakeru',
      'wakeru app download',
      'wakeru iOS app',
      'wakeru Android app',
      'get wakeru app',
    ],
  },
  groupExpenses: {
    title: 'Wakeru Group Expenses — Track & Split Shared Group Travel Costs',
    description:
      'Wakeru makes group expense splitting effortless. Track who paid what in real time and settle the whole crew with minimum transactions.',
    path: '/group-expenses',
    keywords: [
      'Wakeru',
      'wakeru group expenses',
      'group expense splitter',
      'group travel expense tracker',
      'split group travel costs',
    ],
  },
  billSplitting: {
    title: 'Wakeru Bill Splitter — Split Any Dinner, Hotel or Trip Bill Fairly',
    description:
      'Split restaurant checks, hotel bills, and shared transport with Wakeru. Choose equal splits, custom ratios, or item-by-item receipt splits.',
    path: '/bill-splitting',
    keywords: [
      'Wakeru',
      'wakeru bill splitter',
      'bill splitter app',
      'split bills with friends',
      'dinner bill splitter',
    ],
  },
  travelBudget: {
    title: 'Wakeru Travel Budget — Plan & Track Group Trip Finances',
    description:
      'Plan your group trip budget with Wakeru. Set spending limits per category, track real-time costs, and compare budget vs actuals effortlessly.',
    path: '/travel-budget',
    keywords: [
      'Wakeru',
      'wakeru travel budget',
      'travel budget tracker',
      'group trip budget app',
    ],
  },
  receiptScanner: {
    title: 'Wakeru AI Receipt Scanner — Snap & Split Any Itemized Bill',
    description:
      'Wakeru AI receipt scanner reads any printed receipt, extracts all line items, and lets you assign items to companions with one tap.',
    path: '/receipt-scanner',
    keywords: [
      'Wakeru',
      'wakeru receipt scanner',
      'AI receipt scanner app',
      'receipt splitter app',
    ],
  },
  multiCurrency: {
    title: 'Wakeru Multi-Currency — Track 150+ Currencies with Live FX Rates',
    description:
      'Travel internationally and log costs in any currency. Wakeru converts expenses using live interbank rates so your group always knows the true cost.',
    path: '/multi-currency',
    keywords: [
      'Wakeru',
      'wakeru multi currency',
      'multi currency expense tracker',
      'international travel expense app',
    ],
  },
  settlements: {
    title: 'Wakeru Settlements — Instant One-Tap Group Debt Simplification',
    description:
      'Wakeru calculates the minimum number of transactions to clear all group debts. Settle via UPI, PayPal, or bank transfer in seconds.',
    path: '/settlements',
    keywords: [
      'Wakeru',
      'wakeru settlements',
      'group expense settlement app',
      'debt settlement travel app',
    ],
  },
};

/**
 * Normalizes and formats canonical URLs using the www canonical host.
 * Removes query parameters, hashes, and trailing slashes (except root).
 */
export function getCanonicalUrl(path: string = '/'): string {
  const cleanPath = path.split('?')[0].split('#')[0];
  if (!cleanPath || cleanPath === '/') {
    return `${SITE_URL}/`;
  }
  const formatted = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${SITE_URL}${formatted.replace(/\/+$/, '')}`;
}

/**
 * Generates the robots directive string.
 */
export function getRobotsDirective(
  noindex?: boolean,
  nofollow?: boolean,
): string {
  if (noindex) {
    return nofollow ? 'noindex, nofollow' : 'noindex, follow';
  }
  return 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
}

/**
 * Formats a page title. Ensures 'Wakeru' is prominently featured.
 */
export function formatTitle(title?: string): string {
  if (!title) return SEO_CONFIG.defaultTitle;
  if (title.toLowerCase().includes('wakeru')) return title;
  return `Wakeru — ${title}`;
}
