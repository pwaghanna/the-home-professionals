// Search engine and AI assistant data, added to every page at build time:
// share tags, schema.org business data, sitemap.xml, robots.txt and llms.txt.
// Titles and descriptions live in each page's <head>; the FAQ is read from index.html.
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const SITE = 'https://thehomeprofessionals.com.au';
const NAME = 'The Home Professionals';
const BUSINESS = { '@id': `${SITE}/#business` };
const NEENA = { '@id': `${SITE}/about.html#neena` };

const SUBURBS = [
  'Caulfield', 'Elsternwick', 'Glen Huntly', 'Carnegie', 'Murrumbeena', 'Malvern', 'Armadale',
  'Toorak', 'South Yarra', 'Prahran', 'St Kilda', 'Elwood', 'Brighton', 'Bentleigh', 'Ormond',
  'McKinnon', 'Hampton', 'Glen Iris',
];

// [name, anchor, hours per visit, description, { visit type: price }]
const PACKAGES = [
  ['Essential Home Care', 'essential', 3, 'Regular house cleaning and upkeep: dusting, vacuuming, mopping, kitchen, bathroom and bedrooms.', { 'Once off': 220, Weekly: 190, Fortnightly: 200 }],
  ['Home Refresh', 'refresh', 4, 'Everything in Essential Home Care plus linen, laundry folding, appliance exteriors and extra living areas.', { 'Once off': 289, Weekly: 249, Fortnightly: 265 }],
  ['Home Organisation', 'organisation', 4, 'Decluttering and organising wardrobes, pantries, children’s rooms, linen and storage.', { 'Once off': 329, Quarterly: 299 }],
  ['Personal Concierge', 'concierge', 3, 'Shopping, errands, bookings, household paperwork and guest preparation.', { 'Once off': 235, Weekly: 205, Fortnightly: 215 }],
];
const MEMBERSHIPS = [['Silver', 650, 10], ['Gold', 950, 15], ['Platinum', 1450, 24]];
const SPECIALIST = [
  ['Private Personal Assistant', 'assistant', 'Household admin, calendars, travel bookings, appointments and event planning.'],
  ['Moving Assistance', 'moving', 'Packing, unpacking, decluttering before sale, utility connection and new-home setup.'],
  ['Deceased Estate Decluttering & Organising', 'estate', 'Sorting belongings, inventories, charity donations and property presentation for families and executors.'],
  ['Pet Minding & Dog Walking', 'pets', 'Dog walking, pet sitting, feeding visits and companion care.'],
  ['Personal Shopping', 'shopping', 'Groceries, gifts and household essentials, delivered to the door.'],
];

const PAGES = {
  index: { path: '/', label: 'Home' },
  about: { path: '/about.html', label: 'About' },
  services: { path: '/services.html', label: 'Packages' },
  'specialist-services': { path: '/specialist-services.html', label: 'Specialist Services' },
  contact: { path: '/contact.html', label: 'Contact' },
};

const business = {
  '@type': 'LocalBusiness',
  ...BUSINESS,
  name: NAME,
  slogan: 'You live. We handle life!',
  description: 'Home cleaning, organising, personal concierge and lifestyle support for households in Caulfield and across Melbourne.',
  url: `${SITE}/`,
  logo: `${SITE}/images/logo-square.png`,
  image: [`${SITE}/images/share.jpg`],
  telephone: '+61433284257',
  email: 'support@thehomeprofessionals.com.au',
  priceRange: 'From $190 per visit',
  address: { '@type': 'PostalAddress', addressLocality: 'Caulfield', addressRegion: 'VIC', addressCountry: 'AU' },
  areaServed: [...SUBURBS.map((s) => `${s}, Melbourne VIC`), 'Melbourne VIC'].map((name) => ({ '@type': 'Place', name })),
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '17:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '12:00', closes: '17:00' },
  ],
  founder: NEENA,
};

const neena = {
  '@type': 'Person',
  ...NEENA,
  name: 'Neena Hurne',
  jobTitle: 'Co-Founder & Director',
  worksFor: BUSINESS,
  url: `${SITE}/about.html`,
  image: `${SITE}/images/neena-hurne-portrait-1200.webp`,
  hasCredential: [
    'Certificate in Interior Design (Beginner to Advanced)',
    'Bachelor of Commerce – Management & Business Studies',
    'MBA in Human Resource Management',
    'Certified Concierge Specialist',
    'Certified Life & Job Coach',
  ].map((name) => ({ '@type': 'EducationalOccupationalCredential', name })),
};

const service = (name, url, description, extra = {}) => ({
  '@type': 'Service', name, url: SITE + url, description, provider: BUSINESS, areaServed: { '@type': 'City', name: 'Melbourne' }, ...extra,
});

const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function faqs(html) {
  const found = [...html.matchAll(/<details[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
  return found.map(([, q, a]) => ({ q: text(q), a: text(a) }));
}

function schemaFor(page, html) {
  const { path, label } = PAGES[page];
  const graph = [business, neena];
  if (page === 'index') {
    graph.push({ '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: NAME, inLanguage: 'en-AU', publisher: BUSINESS });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs(html).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', '/'], [label, path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })),
    });
  }
  if (page === 'about') graph.push({ '@type': 'AboutPage', url: SITE + path, mainEntity: NEENA });
  if (page === 'contact') graph.push({ '@type': 'ContactPage', url: SITE + path, mainEntity: BUSINESS });
  if (page === 'services') {
    for (const [name, id, hours, description, prices] of PACKAGES) {
      graph.push(service(name, `${path}#${id}`, description, {
        offers: Object.entries(prices).map(([visit, price]) => ({
          '@type': 'Offer', name: `${visit}, ${hours} hours`, price, priceCurrency: 'AUD', url: `${SITE}${path}#${id}`,
        })),
      }));
    }
    graph.push(service('Premium Household Management', `${path}#membership`, 'Monthly membership with a dedicated household support coordinator and priority booking.', {
      offers: MEMBERSHIPS.map(([tier, price, hours]) => ({
        '@type': 'Offer', name: `${tier} membership, up to ${hours} hours a month`, url: `${SITE}${path}#membership`,
        priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'AUD', unitCode: 'MON' },
      })),
    }));
  }
  if (page === 'specialist-services') {
    for (const [name, id, description] of SPECIALIST) graph.push(service(name, `${path}#${id}`, description));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

const link = (name, path, note) => `- [${name}](${SITE}${path}): ${note}`;

function llmsTxt(home) {
  return `# ${NAME}

> Home cleaning, organising, personal concierge and lifestyle support based in Caulfield, Melbourne, Australia. Led by Neena Hurne, Co-Founder & Director. One team for once-off, regular and monthly support.

- Phone: 0433 284 257
- Email: support@thehomeprofessionals.com.au
- Hours: Monday to Friday 8:30am–5:30pm, Saturday and Sunday 12pm–5pm
- Enquiries answered within 24 hours
- Areas: ${SUBURBS.join(', ')} and surrounding Melbourne suburbs

## Packages (AUD)

Exact prices may vary with your home’s size, condition and needs. We’ll confirm your total before your visit.

${PACKAGES.map(([n, id, h, d, p]) => link(n, `/services.html#${id}`, `${d} ${h}-hour visit: ${Object.entries(p).map(([v, c]) => `${v.toLowerCase()} $${c}`).join(', ')}.`)).join('\n')}
${link('Monthly memberships', '/services.html#membership', `${MEMBERSHIPS.map(([t, c, h]) => `${t} $${c.toLocaleString('en-AU')} for up to ${h} hours`).join('; ')}.`)}

## Specialist services (quoted individually)

${SPECIALIST.map(([n, id, d]) => link(n, `/specialist-services.html#${id}`, d)).join('\n')}

## Common questions

${faqs(home).map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## More

${link('About Neena Hurne', '/about.html', 'Background and qualifications.')}
${link('Book or request a quote', '/contact.html', 'Enquiry form, phone, email and hours.')}
`;
}

export default function seo() {
  let root;
  const read = (page) => readFileSync(resolve(root, `${page}.html`), 'utf8');
  return {
    name: 'seo',
    configResolved(config) { root = config.root; },

    // Stops the build if a price quoted here or on the home page no longer matches the packages page.
    buildStart() {
      const shown = new Set(read('services').match(/\$[\d,]+/g));
      const quoted = [...(read('index') + llmsTxt(read('index'))).match(/\$[\d,]+/g)];
      const wrong = [...new Set(quoted.map((p) => p.replace(/,$/, '')))].filter((p) => !shown.has(p));
      if (wrong.length) this.error(`Prices not on services.html: ${wrong.join(', ')}. Update seo.js and index.html.`);
    },

    transformIndexHtml(html, { filename }) {
      const page = basename(filename, '.html');
      if (!PAGES[page]) return;
      const pick = (re) => html.match(re)[1];
      const title = pick(/<title>(.*?)<\/title>/);
      const description = pick(/name="description" content="(.*?)"/);
      const json = JSON.stringify(schemaFor(page, html)).replace(/</g, '\\u003c');
      return html.replace('</head>', () => `<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_AU">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE}${PAGES[page].path}">
<meta property="og:image" content="${SITE}/images/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${NAME}: home cleaning, organising and concierge in Melbourne">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json}</script>
</head>`);
    },

    generateBundle() {
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
      emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(PAGES).map((p) => `<url><loc>${SITE}${p.path}</loc></url>`).join('\n')}
</urlset>
`);
      // Everything is open, including to AI search crawlers.
      emit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
      emit('llms.txt', llmsTxt(read('index')));
    },
  };
}
