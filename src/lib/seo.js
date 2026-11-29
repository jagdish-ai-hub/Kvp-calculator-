import site from '../data/site.json';
import { ui } from './ui.js';
import { meta, faqs, current, amounts } from './content.js';

export const pageUrl = (lang, path) => `${site.siteUrl}${lang === 'hi' ? '/hi' : ''}/${path ? path + '/' : ''}`;
export const localPath = (lang, path) => `${lang === 'hi' ? '/hi' : ''}/${path ? path + '/' : ''}`;

export function buildJsonLd(lang, route) {
  const m = meta(lang, route);
  const t = ui[lang];
  const url = pageUrl(lang, route.path);
  const inLanguage = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const graph = [];

  graph.push({
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name: m.title, description: m.description, inLanguage,
    isPartOf: { '@id': `${site.siteUrl}/#website` },
    datePublished: site.datePublished, dateModified: site.lastUpdated,
    breadcrumb: { '@id': `${url}#breadcrumb` },
  });

  const crumbs = [{ name: t.breadcrumbHome, url: pageUrl(lang, '') }];
  if (route.key !== 'home') crumbs.push({ name: m.h1, url });
  graph.push({
    '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  });

  if (['home', 'amount', 'early', 'post'].includes(route.key)) {
    graph.push({
      '@type': 'WebApplication', '@id': `${url}#app`, name: m.h1, url, inLanguage,
      applicationCategory: 'FinanceApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript for live updates',
      description: m.description, dateModified: site.lastUpdated,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      featureList: lang === 'hi'
        ? ['परिपक्वता राशि और तारीख', 'समय से पहले निकासी की राशि', 'साल-दर-साल तालिका और चार्ट', 'लक्ष्य राशि के लिए ज़रूरी निवेश']
        : ['Maturity amount and date', 'Early withdrawal value', 'Year-wise table and charts', 'Investment needed for a target amount'],
    });
  }

  if (route.key === 'home') {
    graph.push({ '@type': 'WebSite', '@id': `${site.siteUrl}/#website`, url: `${site.siteUrl}/`, name: site.siteName, inLanguage: ['en-IN', 'hi-IN'], publisher: { '@id': `${site.siteUrl}/#org` } });
    graph.push({ '@type': 'Organization', '@id': `${site.siteUrl}/#org`, name: site.siteName, url: `${site.siteUrl}/`, logo: { '@type': 'ImageObject', url: `${site.siteUrl}/icon-512.png`, width: 512, height: 512 } });
  }

  const f = route.key === 'about' ? [] : faqs(lang, route.key, route);
  if (f.length) {
    graph.push({
      '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage, mainEntity: f.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
