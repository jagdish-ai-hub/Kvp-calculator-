// "More calculators" cross-links to Mutual Fund Compare. Every URL below was read from
// https://mutualfundcompare.in (/tools/, /hi/tools/ and the home page); do not add unverified paths.
const BASE = 'https://mutualfundcompare.in';

export const moreTools = {
  en: {
    h2: 'More calculators',
    intro: `Looking for more tools? Visit <a href="${BASE}/tools/" target="_blank" rel="noopener">Mutual Fund Compare</a> for the SSY calculator, FD calculator with tax and inflation, mutual fund compare, SIP, EMI and many other calculators.`,
    links: [
      { label: 'SSY calculator', href: `${BASE}/schemes/sukanya-samriddhi-calculator/` },
      { label: 'FD calculator', href: `${BASE}/tools/fd-calculator/` },
      { label: 'Compare mutual funds', href: `${BASE}/compare/` },
      { label: 'SIP calculator', href: `${BASE}/tools/sip-calculator/` },
      { label: 'PPF calculator', href: `${BASE}/schemes/ppf-calculator/` },
      { label: 'EMI calculator', href: `${BASE}/tools/emi-calculator/` },
      { label: 'All calculators', href: `${BASE}/tools/` },
    ],
    footer: 'More tools',
    footerLinks: [{ label: 'SSY', i: 0 }, { label: 'FD', i: 1 }, { label: 'Mutual Fund Compare', i: 2 }, { label: 'All calculators', i: 6 }],
    newTab: 'opens in a new tab',
  },
  hi: {
    h2: 'और कैलकुलेटर',
    intro: `और टूल चाहिए? <a href="${BASE}/hi/tools/" target="_blank" rel="noopener">Mutual Fund Compare</a> पर सुकन्या समृद्धि (SSY) जैसी सरकारी योजनाओं के कैलकुलेटर, टैक्स और महँगाई वाला FD कैलकुलेटर, म्यूचुअल फंड तुलना, SIP, EMI और कई दूसरे कैलकुलेटर देखें।`,
    links: [
      { label: 'SSY और सरकारी योजनाएँ', href: `${BASE}/hi/schemes/` },
      { label: 'FD कैलकुलेटर', href: `${BASE}/hi/tools/fd-calculator/` },
      { label: 'म्यूचुअल फंड तुलना', href: `${BASE}/compare/` },
      { label: 'SIP कैलकुलेटर', href: `${BASE}/hi/tools/sip-calculator/` },
      { label: 'लंपसम कैलकुलेटर', href: `${BASE}/hi/tools/lumpsum-calculator/` },
      { label: 'EMI कैलकुलेटर', href: `${BASE}/hi/tools/emi-calculator/` },
      { label: 'सभी कैलकुलेटर', href: `${BASE}/hi/tools/` },
    ],
    footer: 'और टूल',
    footerLinks: [{ label: 'SSY', i: 0 }, { label: 'FD', i: 1 }, { label: 'Mutual Fund Compare', i: 2 }, { label: 'सभी कैलकुलेटर', i: 6 }],
    newTab: 'नए टैब में खुलता है',
  },
};
