import { SEO_CONFIG, SITE_URL, getCanonicalUrl } from './seo.config';

/**
 * Generates Schema.org JSON-LD for the Wakeru Organization & Brand Entity.
 * Used on homepage and landing pages to anchor "Wakeru" as the primary brand entity.
 */
export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SEO_CONFIG.siteName,
    legalName: 'Wakeru Split Technologies',
    alternateName: [
      'Wakeru Split',
      'TripSplit',
      'tripsplit.wakeru.net',
      'TripSplit by Wakeru',
      'Wakeru',
      'Wakeru App',
      'Wakeru.net',
      'Wakeru Travel Expense Splitter',
    ],
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/og-image.png`,
      width: 1200,
      height: 630,
      caption: `${SEO_CONFIG.siteName} — Group Travel & Expense Splitting App`,
    },
    image: `${SITE_URL}/og-image.png`,
    description: `${SEO_CONFIG.siteName} is the all-in-one group travel expense splitting platform. Track multi-currency spending, scan receipts with AI, simplify debts, and settle seamlessly with friends.`,
    brand: {
      '@type': 'Brand',
      name: SEO_CONFIG.siteName,
      alternateName: [
        'Wakeru Split',
        'TripSplit',
        'tripsplit.wakeru.net',
        'Wakeru App',
      ],
      url: SITE_URL,
      logo: `${SITE_URL}/og-image.png`,
      slogan: 'Split group trip expenses and bills effortlessly.',
    },
    sameAs: [
      'https://tripsplit.wakeru.net',
      'https://wakeru.net',
      'https://twitter.com/wakeruapp',
      'https://github.com/manish5476/wakeru',
      'https://www.producthunt.com/products/wakeru',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: `${SITE_URL}/faq`,
      email: 'tripSplit@proton.me',
      availableLanguage: ['en', 'ja', 'hi'],
    },
  };
}

/**
 * Generates Schema.org JSON-LD for the WebSite.
 * Helps Google identify www.wakeru.net as official canonical website.
 */
export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SEO_CONFIG.siteName,
    alternateName: [
      'Wakeru Split Official Website',
      'TripSplit',
      'tripsplit.wakeru.net',
      'Wakeru Split',
      'Wakeru Net',
      'Wakeru App',
      'TripSplit by Wakeru',
    ],
    url: SITE_URL,
    description: SEO_CONFIG.defaultDescription,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    inLanguage: 'en-US',
  };
}

/**
 * Generates Schema.org JSON-LD for the SoftwareApplication.
 * Directly links the brand entity to the travel/fintech application category.
 */
export function buildSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#application`,
    name: SEO_CONFIG.siteName,
    alternateName: [
      'Wakeru Split App',
      'TripSplit',
      'tripsplit.wakeru.net',
      'Wakeru Split',
      'Wakeru — Travel & Group Expense Splitter',
      'TripSplit by Wakeru',
      'Wakeru Bill Splitter',
    ],
    applicationCategory: 'FinanceApplication, TravelApplication',
    applicationSubCategory: 'Expense Splitting & Travel Itinerary',
    operatingSystem: 'iOS, Android, Web, macOS, Windows',
    description:
      'Wakeru is the premier free travel expense splitting app for groups and companions. Features include multi-currency expense tracking with live FX rates, AI receipt scanning, automatic debt simplification, offline-first architecture, and instant group settlement.',
    url: SITE_URL,
    image: `${SITE_URL}/og-image.png`,
    screenshot: `${SITE_URL}/og-image.png`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free plan — unlimited trips, groups, and expense splitting',
    },
    featureList: [
      'Split trip expenses with friends equally, by percentage, or custom amounts',
      'AI receipt scanner — snap a receipt photo and Wakeru itemizes every line',
      'Multi-currency support with live interbank FX exchange rates across 150+ currencies',
      'Automatic debt simplification — reduces total number of payments needed to settle up',
      'Offline-first expense logging — works on flights and remote international destinations',
      'Group trip expense settlement via UPI, PayPal, or bank transfer',
      'Real-time balance tracking across all travel crew members',
      'Collaborative trip itinerary planning and timeline budgeting',
      'Export detailed trip financial reports to PDF, Excel, and CSV',
    ],
    author: {
      '@id': `${SITE_URL}/#organization`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

/**
 * Generates Schema.org BreadcrumbList JSON-LD.
 * Add to any public page that is 2+ levels deep in the site hierarchy.
 */
export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  };
}

/**
 * Generates Schema.org FAQPage JSON-LD.
 * Eligible for Google FAQ rich snippets (expandable answers in search results).
 */
export function buildFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
