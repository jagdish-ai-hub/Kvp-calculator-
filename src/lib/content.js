import rates from '../data/rates.json';
import site from '../data/site.json';
import { calculate, valueAt } from './kvp-core.js';
import { fmtDate, inr, ym } from './format.js';

export const periods = rates.periods;
export const current = periods[periods.length - 1];
export const refDate = site.lastUpdated;
export const year = refDate.slice(0, 4);

export const amounts = [
  { slug: '1000', value: 1000, en: '₹1,000', hi: '₹1,000' },
  { slug: '5000', value: 5000, en: '₹5,000', hi: '₹5,000' },
  { slug: '10000', value: 10000, en: '₹10,000', hi: '₹10,000' },
  { slug: '25000', value: 25000, en: '₹25,000', hi: '₹25,000' },
  { slug: '50000', value: 50000, en: '₹50,000', hi: '₹50,000' },
  { slug: '1-lakh', value: 100000, en: '₹1 lakh', hi: '₹1 लाख' },
  { slug: '2-lakh', value: 200000, en: '₹2 lakh', hi: '₹2 लाख' },
  { slug: '5-lakh', value: 500000, en: '₹5 lakh', hi: '₹5 लाख' },
  { slug: '10-lakh', value: 1000000, en: '₹10 lakh', hi: '₹10 लाख' },
];

/** @type {import('./types').Route[]} */
export const routes = [
  { key: 'home', path: '' },
  ...amounts.map((a) => ({ key: 'amount', path: `kvp-calculator/${a.slug}`, amount: a })),
  { key: 'rate', path: 'kvp-interest-rate' },
  { key: 'early', path: 'kvp-premature-withdrawal' },
  { key: 'post', path: 'post-office-kvp-calculator' },
  { key: 'about', path: 'about' },
];

const R = current.rate, M = current.months;
const date = (iso, l) => fmtDate(iso, l);
const q = site.rateQuarter;

// ---------- Titles and descriptions ----------
export function meta(lang, route) {
  const en = lang === 'en';
  const qLabel = en ? q.label : q.labelHi;
  switch (route.key) {
    case 'home':
      return en
        ? { title: `KVP Calculator ${year}: Maturity Amount, Date & Early Withdrawal`, h1: 'KVP Calculator – Kisan Vikas Patra Maturity Calculator',
            description: `Free KVP calculator for ${qLabel}: maturity amount, date and early withdrawal value at ${R}% p.a. Any amount, with charts, in English and Hindi.`,
            lede: `Kisan Vikas Patra pays ${R}% a year, compounded yearly, and doubles your money in ${ym(M, 'en')}. Enter an amount to see exactly when and how much you get.` }
        : { title: `KVP कैलकुलेटर ${year}: किसान विकास पत्र परिपक्वता राशि और तारीख`, h1: 'KVP कैलकुलेटर – किसान विकास पत्र परिपक्वता कैलकुलेटर',
            description: `${qLabel} की ${R}% दर पर KVP की परिपक्वता राशि, परिपक्वता तिथि और समय से पहले निकासी का मुफ़्त कैलकुलेटर। किसी भी राशि के लिए, चार्ट के साथ।`,
            lede: `किसान विकास पत्र पर ${R}% वार्षिक चक्रवृद्धि ब्याज मिलता है और पैसा ${ym(M, 'hi')} में दोगुना हो जाता है। राशि डालकर देखें कि कब और कितना मिलेगा।` };
    case 'amount': {
      const a = route.amount;
      return en
        ? { title: `${a.en} KVP Calculator: Maturity Amount & Date (${year})`, h1: `${a.en} KVP Calculator`,
            description: `${a.en} in Kisan Vikas Patra becomes ${inr(a.value * 2, 'en')} in ${ym(M, 'en')} at ${R}% p.a. See the maturity date, year-wise growth and early-withdrawal values.`,
            lede: `What does ${a.en} grow to in Kisan Vikas Patra? Here is the maturity value, date and the value if you withdraw early.` }
        : { title: `${a.hi} KVP कैलकुलेटर: परिपक्वता राशि और तारीख (${year})`, h1: `${a.hi} KVP कैलकुलेटर`,
            description: `किसान विकास पत्र में ${a.hi} लगाने पर ${R}% दर से ${ym(M, 'hi')} में ${inr(a.value * 2, 'hi')} मिलेंगे। परिपक्वता तिथि, साल-दर-साल बढ़त और समय से पहले निकासी की राशि देखें।`,
            lede: `किसान विकास पत्र में ${a.hi} लगाने पर कितना मिलेगा? परिपक्वता राशि, तारीख और समय से पहले निकासी की राशि यहाँ है।` };
    }
    case 'rate':
      return en
        ? { title: `KVP Interest Rate ${year}: ${R}% & Rate History (Oct–Dec)`, h1: `KVP Interest Rate ${year}: ${R}% p.a.`,
            description: `KVP interest rate is ${R}% p.a. compounded yearly (${q.label}); money doubles in ${M} months. Rate history since 2014 and a comparison with post office schemes.`,
            lede: `The Government of India reviews small-savings rates every quarter. This page tracks the KVP rate and shows how it has moved.` }
        : { title: `KVP ब्याज दर ${year}: ${R}% और दर का इतिहास (अक्टूबर–दिसंबर)`, h1: `KVP ब्याज दर ${year}: ${R}% वार्षिक`,
            description: `किसान विकास पत्र की ब्याज दर ${R}% वार्षिक (चक्रवृद्धि) है और राशि ${M} महीनों में दोगुनी होती है। 2014 से दर का इतिहास और पोस्ट ऑफिस की दूसरी योजनाओं से तुलना।`,
            lede: `भारत सरकार छोटी बचत योजनाओं की दरें हर तिमाही तय करती है। यहाँ KVP की दर और उसका इतिहास है।` };
    case 'early':
      return en
        ? { title: `KVP Calculator After 2.5 Years & Before Maturity`, h1: 'KVP Early Withdrawal Calculator: After 2.5 Years or Before Maturity',
            description: `Calculate what you get if you withdraw Kisan Vikas Patra after 2.5 years (30 months) or any time before maturity. Lock-in rules, value table and chart.`,
            lede: 'KVP can be encashed early only after the 30-month lock-in. Pick when you plan to withdraw and see the approximate value.' }
        : { title: `KVP कैलकुलेटर: 2.5 साल बाद या परिपक्वता से पहले निकासी`, h1: 'KVP समय से पहले निकासी कैलकुलेटर: 2.5 साल बाद या परिपक्वता से पहले',
            description: `किसान विकास पत्र को 2.5 साल (30 महीने) बाद या परिपक्वता से पहले निकालने पर कितना मिलेगा, यहाँ देखें। लॉक-इन नियम, राशि तालिका और चार्ट।`,
            lede: 'KVP समय से पहले केवल 30 महीने के लॉक-इन के बाद ही निकाला जा सकता है। निकासी का समय चुनें और अनुमानित राशि देखें।' };
    case 'post':
      return en
        ? { title: `Post Office KVP Calculator ${year}: Rate, Maturity & How to Buy`, h1: 'Post Office KVP Calculator',
            description: `Post office KVP calculator with the current ${R}% rate. Check maturity value, then see how to buy Kisan Vikas Patra at a post office, documents needed and key rules.`,
            lede: `Kisan Vikas Patra is a Government of India savings certificate sold through post offices. Calculate your maturity value, then see how to buy it.` }
        : { title: `पोस्ट ऑफिस KVP कैलकुलेटर ${year}: दर, परिपक्वता और खरीदने का तरीका`, h1: 'पोस्ट ऑफिस KVP कैलकुलेटर',
            description: `मौजूदा ${R}% दर के साथ पोस्ट ऑफिस KVP कैलकुलेटर। परिपक्वता राशि देखें और जानें कि पोस्ट ऑफिस से किसान विकास पत्र कैसे खरीदें, कौन से दस्तावेज़ लगेंगे।`,
            lede: 'किसान विकास पत्र भारत सरकार का बचत प्रमाणपत्र है जो पोस्ट ऑफिस से मिलता है। पहले परिपक्वता राशि निकालें, फिर खरीदने का तरीका देखें।' };
    default:
      return en
        ? { title: 'About KVP Calculator: Method, Sources & Update Policy', h1: 'About this calculator', description: 'How the KVP calculator works, where the rates come from, when they are updated, and what it does not cover.', lede: 'How the numbers are produced, where they come from and when they are refreshed.' }
        : { title: 'KVP कैलकुलेटर के बारे में: तरीका, स्रोत और अपडेट नीति', h1: 'इस कैलकुलेटर के बारे में', description: 'KVP कैलकुलेटर कैसे काम करता है, दरें कहाँ से आती हैं, कब अपडेट होती हैं और इसमें क्या शामिल नहीं है।', lede: 'आँकड़े कैसे बनते हैं, कहाँ से आते हैं और कब ताज़ा किए जाते हैं।' };
  }
}

// ---------- FAQs (shown on the page and reused for FAQPage JSON-LD) ----------
export function faqs(lang, key, route) {
  const en = lang === 'en';
  const cur = calculate(100000, current, refDate);
  const at30 = valueAt(100000, R, 30, M);
  const a = route?.amount;
  const base = en
    ? [
        { q: 'What is the current KVP interest rate?', a: `The Kisan Vikas Patra rate is ${R}% per year, compounded yearly, for certificates bought in ${q.label}. India Post lists the same rate on its savings schemes page. The rate is reviewed every quarter, but a certificate keeps the rate of the quarter in which it was bought.` },
        { q: 'In how many years does KVP double?', a: `At ${R}% the money doubles in ${M} months (${ym(M, 'en')}). For example ${inr(10000, 'en')} becomes ${inr(20000, 'en')}.` },
        { q: 'How is KVP maturity amount calculated?', a: `Maturity = Investment × (1 + rate)^years, using the rate of the quarter of purchase. The government sets the rate and the number of months so that the result is exactly twice the investment. With ${R}% that takes ${M} months.` },
        { q: 'What is the minimum and maximum investment in KVP?', a: 'The minimum investment is ₹1,000. There is no upper limit. Certificates are issued in fixed denominations, so ask your post office how to make up the exact amount you want.' },
        { q: 'Can I withdraw KVP before maturity?', a: `Yes, but only after a lock-in of 30 months (2.5 years). Before that, encashment is allowed only in special cases such as the holder’s death or a court order. After 30 months the payout is lower than the maturity value. Our early-withdrawal calculator shows an approximate figure; for example ${inr(100000, 'en')} withdrawn after 30 months is roughly ${inr(at30, 'en')}.` },
        { q: 'Is KVP interest taxable?', a: 'Yes. Interest on Kisan Vikas Patra is taxable and there is no tax deduction under Section 80C on the investment. Rules can change, so check the latest income tax rules or ask a chartered accountant.' },
        { q: 'If the rate changes, does my KVP interest change?', a: 'No. The rate and maturity period are fixed on the day you buy the certificate. A later change only affects certificates bought after it.' },
        { q: 'Where can I buy Kisan Vikas Patra?', a: 'KVP is sold by post offices. Visit a post office with your ID and address proof, fill in the application and pay the amount. See our post office KVP page for the steps.' },
        { q: 'Who can invest in KVP?', a: 'Adult Indian residents can buy KVP in their own name or jointly, and a guardian can buy it for a minor. Check scheme rules for NRIs and other categories with your post office before applying.' },
        { q: 'Is KVP safe?', a: 'KVP is a Government of India small-savings scheme, so the principal and interest are backed by the government. Its return is fixed at purchase and does not move with the market.' },
      ]
    : [
        { q: 'KVP की मौजूदा ब्याज दर कितनी है?', a: `${q.labelHi} में खरीदे गए किसान विकास पत्र पर ${R}% वार्षिक ब्याज मिलता है, जो हर साल जुड़ता (चक्रवृद्धि) है। इंडिया पोस्ट के बचत योजना पेज पर भी यही दर है। दर हर तिमाही बदल सकती है, पर प्रमाणपत्र को उसी तिमाही की दर मिलती है जिसमें वह खरीदा गया।` },
        { q: 'KVP कितने साल में दोगुना होता है?', a: `${R}% दर पर पैसा ${M} महीने (${ym(M, 'hi')}) में दोगुना होता है। जैसे ${inr(10000, 'hi')} के ${inr(20000, 'hi')} हो जाएँगे।` },
        { q: 'KVP की परिपक्वता राशि कैसे निकालते हैं?', a: `परिपक्वता राशि = निवेश × (1 + दर)^वर्ष, खरीद की तिमाही की दर से। सरकार दर और महीनों की संख्या ऐसी तय करती है कि नतीजा ठीक दोगुना आए। ${R}% पर इसमें ${M} महीने लगते हैं।` },
        { q: 'KVP में कम से कम और ज़्यादा से ज़्यादा कितना निवेश कर सकते हैं?', a: 'कम से कम ₹1,000 लगाने होते हैं और ऊपरी सीमा नहीं है। प्रमाणपत्र तय मूल्यवर्ग में मिलते हैं, इसलिए जितनी राशि चाहिए उसे बनाने का तरीका पोस्ट ऑफिस से पूछ लें।' },
        { q: 'क्या KVP परिपक्वता से पहले निकाला जा सकता है?', a: `हाँ, पर 30 महीने (2.5 साल) के लॉक-इन के बाद ही। इससे पहले केवल खास हालात, जैसे धारक की मृत्यु या अदालत के आदेश, में निकासी होती है। 30 महीने बाद मिलने वाली राशि परिपक्वता राशि से कम होती है। हमारे कैलकुलेटर में अनुमानित राशि दिखती है; जैसे ${inr(100000, 'hi')} को 30 महीने बाद निकालने पर लगभग ${inr(at30, 'hi')}।` },
        { q: 'क्या KVP का ब्याज टैक्स के दायरे में आता है?', a: 'हाँ, किसान विकास पत्र का ब्याज कर योग्य है और निवेश पर धारा 80C की छूट नहीं मिलती। नियम बदल सकते हैं, इसलिए ताज़ा आयकर नियम देखें या चार्टर्ड अकाउंटेंट से पूछें।' },
        { q: 'दर बदलने पर क्या मेरे KVP का ब्याज बदल जाएगा?', a: 'नहीं। दर और अवधि प्रमाणपत्र खरीदने के दिन ही तय हो जाती है। बाद की तब्दीली केवल नए प्रमाणपत्रों पर लागू होती है।' },
        { q: 'किसान विकास पत्र कहाँ से खरीदें?', a: 'KVP पोस्ट ऑफिस से मिलता है। पहचान और पते का प्रमाण लेकर जाएँ, आवेदन भरें और राशि जमा करें। चरण हमारे पोस्ट ऑफिस KVP पेज पर हैं।' },
        { q: 'KVP में कौन निवेश कर सकता है?', a: 'भारत के वयस्क निवासी अपने नाम से या संयुक्त रूप से खरीद सकते हैं, और नाबालिग के लिए अभिभावक खरीद सकता है। NRI और अन्य श्रेणियों के लिए आवेदन से पहले पोस्ट ऑफिस से नियम पूछ लें।' },
        { q: 'क्या KVP सुरक्षित है?', a: 'KVP भारत सरकार की लघु बचत योजना है, इसलिए मूलधन और ब्याज सरकार की गारंटी में हैं। रिटर्न खरीद के समय तय हो जाता है और बाज़ार के साथ नहीं बदलता।' },
      ];

  if (key === 'early') {
    return en
      ? [
          { q: 'How much will I get from KVP after 2.5 years?', a: `The lock-in ends after 30 months. Using completed years only, ${inr(100000, 'en')} is worth about ${inr(at30, 'en')} at that point (against ${inr(200000, 'en')} at maturity). India Post’s own schedule decides the exact payout, so confirm at your post office.` },
          { q: 'Can I break KVP before 2.5 years?', a: 'Generally no. Early encashment is allowed only after 30 months, except in cases such as the death of the holder or a court order.' },
          { q: 'Is there a penalty for early KVP withdrawal?', a: 'There is no separate penalty line, but you do not earn the full return: the payout before maturity is lower than the maturity value, and it rises as time passes.' },
          { q: 'Which is better, withdrawing early or holding to maturity?', a: `Holding to maturity gives exactly double. For example ${inr(100000, 'en')} becomes ${inr(200000, 'en')} after ${ym(M, 'en')}, while withdrawing after 5 years gives roughly ${inr(valueAt(100000, R, 60, M), 'en')}.` },
          { q: 'Why is the calculator value “approximate”?', a: 'Our calculator credits interest for completed years only and applies the current rate. India Post uses its own encashment schedule, so the actual amount can differ slightly.' },
          ...base.slice(4, 5),
        ]
      : [
          { q: '2.5 साल बाद KVP से कितना मिलेगा?', a: `लॉक-इन 30 महीने बाद ख़त्म होता है। पूरे हो चुके वर्षों के हिसाब से ${inr(100000, 'hi')} की कीमत तब लगभग ${inr(at30, 'hi')} होती है (परिपक्वता पर ${inr(200000, 'hi')})। सटीक भुगतान इंडिया पोस्ट की तालिका से तय होता है, इसलिए पोस्ट ऑफिस में पुष्टि कर लें।` },
          { q: 'क्या 2.5 साल से पहले KVP तोड़ सकते हैं?', a: 'आमतौर पर नहीं। समय से पहले निकासी 30 महीने बाद ही होती है, सिर्फ़ धारक की मृत्यु या अदालत के आदेश जैसे मामलों को छोड़कर।' },
          { q: 'क्या KVP जल्दी निकालने पर जुर्माना लगता है?', a: 'अलग से जुर्माना नहीं है, पर पूरा रिटर्न नहीं मिलता: परिपक्वता से पहले मिलने वाली राशि कम होती है और समय बीतने के साथ बढ़ती जाती है।' },
          { q: 'जल्दी निकालना बेहतर है या परिपक्वता तक रुकना?', a: `परिपक्वता तक रुकने पर ठीक दोगुना मिलता है। जैसे ${inr(100000, 'hi')} के ${ym(M, 'hi')} बाद ${inr(200000, 'hi')} होते हैं, जबकि 5 साल बाद निकालने पर लगभग ${inr(valueAt(100000, R, 60, M), 'hi')} मिलते हैं।` },
          { q: 'कैलकुलेटर की राशि “अनुमानित” क्यों है?', a: 'हमारा कैलकुलेटर केवल पूरे हो चुके वर्षों का ब्याज जोड़ता है और मौजूदा दर लेता है। इंडिया पोस्ट अपनी निकासी तालिका इस्तेमाल करता है, इसलिए असल राशि थोड़ी अलग हो सकती है।' },
          ...base.slice(4, 5),
        ];
  }
  if (key === 'amount') {
    const w = (n) => valueAt(a.value, R, n, M);
    return en
      ? [
          { q: `How much will ${a.en} become in KVP?`, a: `${a.en} becomes ${inr(a.value * 2, 'en')} after ${ym(M, 'en')} at ${R}% p.a. compounded yearly (certificates bought in ${q.label}).` },
          { q: `What is the maturity date of ${a.en} KVP?`, a: `If bought on ${date(refDate, 'en')}, it matures on ${date(cur.maturityDate, 'en')}. The maturity date is always ${M} months after the purchase date for certificates bought at ${R}%.` },
          { q: `What will ${a.en} KVP be worth after 5 years?`, a: `Approximately ${inr(w(60), 'en')} if withdrawn after 5 years, counting completed years only. Confirm with your post office.` },
          { q: `Can I withdraw ${a.en} KVP before maturity?`, a: 'Only after the 30-month lock-in (2.5 years). Before that, only special cases such as the holder’s death or a court order are allowed.' },
          { q: `How much should I invest in KVP to get ${inr(a.value * 2, 'en')}?`, a: `Invest ${a.en}: KVP doubles your money, so ${a.en} today becomes ${inr(a.value * 2, 'en')} at maturity.` },
        ]
      : [
          { q: `KVP में ${a.hi} कितने हो जाएँगे?`, a: `${a.hi} लगाने पर ${R}% वार्षिक चक्रवृद्धि दर से ${ym(M, 'hi')} बाद ${inr(a.value * 2, 'hi')} मिलेंगे (${q.labelHi} में खरीदे गए प्रमाणपत्र)।` },
          { q: `${a.hi} के KVP की परिपक्वता तिथि क्या होगी?`, a: `${date(refDate, 'hi')} को खरीदने पर यह ${date(cur.maturityDate, 'hi')} को परिपक्व होगा। ${R}% दर वाले प्रमाणपत्र खरीद की तारीख से ${M} महीने बाद परिपक्व होते हैं।` },
          { q: `5 साल बाद ${a.hi} का KVP कितना होगा?`, a: `5 साल बाद निकालने पर लगभग ${inr(w(60), 'hi')}, पूरे हो चुके वर्षों के हिसाब से। पोस्ट ऑफिस में पुष्टि कर लें।` },
          { q: `क्या ${a.hi} का KVP परिपक्वता से पहले निकाल सकते हैं?`, a: 'केवल 30 महीने (2.5 साल) के लॉक-इन के बाद। उससे पहले सिर्फ़ धारक की मृत्यु या अदालत के आदेश जैसे खास मामलों में।' },
          { q: `${inr(a.value * 2, 'hi')} पाने के लिए KVP में कितना लगाएँ?`, a: `${a.hi} लगाइए: KVP पैसा दोगुना करता है, इसलिए आज के ${a.hi} परिपक्वता पर ${inr(a.value * 2, 'hi')} हो जाएँगे।` },
        ];
  }
  if (key === 'rate') {
    return en
      ? [
          base[0], base[6],
          { q: 'When does the KVP rate change?', a: 'The Ministry of Finance announces small-savings rates quarter by quarter, usually near the end of the previous quarter. The next review is for the January–March quarter.' },
          { q: 'What was the highest KVP rate?', a: `The scheme relaunched in 2014 at 8.7%, with money doubling in 100 months. The rate has been lower since.` },
          { q: 'Is KVP better than NSC or a bank FD?', a: `It depends on the rate when you buy and the time you can stay invested. KVP doubles money in ${ym(M, 'en')} with a government guarantee, NSC is a 5-year certificate, and FD rates differ by bank. Compare the rates on this page with your bank’s.` },
          base[1],
        ]
      : [
          base[0], base[6],
          { q: 'KVP की दर कब बदलती है?', a: 'वित्त मंत्रालय छोटी बचत की दरें हर तिमाही घोषित करता है, आमतौर पर पिछली तिमाही के अंत के आसपास। अगली समीक्षा जनवरी–मार्च तिमाही की है।' },
          { q: 'KVP की अब तक की सबसे ऊँची दर कितनी रही?', a: 'योजना 2014 में 8.7% दर पर दोबारा शुरू हुई थी, तब पैसा 100 महीने में दोगुना होता था। उसके बाद दर घटी है।' },
          { q: 'क्या KVP, NSC या बैंक FD से बेहतर है?', a: `यह खरीद के समय की दर और आप कितने समय निवेश रख सकते हैं, इस पर निर्भर है। KVP सरकारी गारंटी के साथ ${ym(M, 'hi')} में पैसा दोगुना करता है, NSC 5 साल का प्रमाणपत्र है, और FD की दरें बैंक के अनुसार अलग होती हैं। इस पेज की दरों को अपने बैंक की दर से मिला लें।` },
          base[1],
        ];
  }
  if (key === 'post') {
    return en
      ? [
          base[7], base[8], base[3], base[0],
          { q: 'What documents are needed to buy KVP at a post office?', a: 'Usually the application form, a passport-size photo, identity and address proof such as Aadhaar, and PAN where required. Requirements can vary, so confirm with the post office.' },
          base[4],
        ]
      : [
          base[7], base[8], base[3], base[0],
          { q: 'पोस्ट ऑफिस से KVP खरीदने के लिए कौन से दस्तावेज़ चाहिए?', a: 'आमतौर पर आवेदन पत्र, पासपोर्ट साइज़ फ़ोटो, आधार जैसा पहचान और पते का प्रमाण, और ज़रूरत हो तो PAN। नियम अलग हो सकते हैं, इसलिए पोस्ट ऑफिस से पुष्टि कर लें।' },
          base[4],
        ];
  }
  return base;
}

// ---------- Body sections ----------
export function sections(lang, route) {
  const en = lang === 'en';
  const cur = calculate(100000, current, refDate);
  const mat = date(cur.maturityDate, lang);
  const out = [];
  if (route.key === 'home') {
    out.push(
      en
        ? { id: 'how', h2: 'How KVP maturity is calculated', p: [
            `Kisan Vikas Patra (KVP) is a savings certificate of the Government of India. Interest is compounded yearly, and the rate and the doubling period are fixed on the day you buy.`,
            `Formula: <strong>Maturity = Investment × (1 + r)<sup>t</sup></strong>, where r = ${R}% and t = ${M}/12 years. At ${R}% this is almost exactly 2×, so ${inr(100000, 'en')} invested on ${date(refDate, 'en')} becomes ${inr(200000, 'en')} on ${mat}.`] }
        : { id: 'how', h2: 'KVP की परिपक्वता राशि कैसे निकलती है', p: [
            `किसान विकास पत्र (KVP) भारत सरकार का बचत प्रमाणपत्र है। ब्याज हर साल जुड़ता है, और दर तथा दोगुना होने की अवधि खरीद के दिन ही तय हो जाती है।`,
            `सूत्र: <strong>परिपक्वता राशि = निवेश × (1 + r)<sup>t</sup></strong>, जहाँ r = ${R}% और t = ${M}/12 वर्ष। ${R}% पर यह लगभग ठीक 2 गुना होता है, इसलिए ${date(refDate, 'hi')} को लगाए ${inr(100000, 'hi')} ${mat} को ${inr(200000, 'hi')} हो जाएँगे।`] },
      { id: 'glance', h2: en ? 'KVP at a glance' : 'एक नज़र में KVP', table: en
        ? [['Interest rate', `${R}% p.a., compounded yearly`], ['Rate applies to', q.label], ['Doubles in', `${M} months (${ym(M, 'en')})`], ['Minimum investment', '₹1,000'], ['Maximum investment', 'No limit'], ['Lock-in', '30 months (2.5 years)'], ['Issued by', 'Government of India, through post offices'], ['Tax', 'Interest is taxable; no Section 80C deduction']]
        : [['ब्याज दर', `${R}% वार्षिक, चक्रवृद्धि`], ['दर किस अवधि की', q.labelHi], ['दोगुना होने में', `${M} महीने (${ym(M, 'hi')})`], ['न्यूनतम निवेश', '₹1,000'], ['अधिकतम निवेश', 'कोई सीमा नहीं'], ['लॉक-इन', '30 महीने (2.5 साल)'], ['जारीकर्ता', 'भारत सरकार, पोस्ट ऑफिस के माध्यम से'], ['कर', 'ब्याज कर योग्य; धारा 80C की छूट नहीं']] },
    );
  }
  if (route.key === 'amount') {
    const a = route.amount;
    const c = calculate(a.value, current, refDate);
    const w = (m) => valueAt(a.value, R, m, M);
    out.push(
      en
        ? { id: 'ans', h2: `${a.en} in KVP: the short answer`, p: [`${a.en} invested in Kisan Vikas Patra on ${date(refDate, 'en')} earns ${R}% p.a. compounded yearly and becomes <strong>${inr(a.value * 2, 'en')}</strong> on <strong>${date(c.maturityDate, 'en')}</strong> (${ym(M, 'en')}). Your interest is ${inr(a.value, 'en')}.`] }
        : { id: 'ans', h2: `KVP में ${a.hi}: सीधा जवाब`, p: [`${date(refDate, 'hi')} को किसान विकास पत्र में ${a.hi} लगाने पर ${R}% वार्षिक चक्रवृद्धि ब्याज से <strong>${date(c.maturityDate, 'hi')}</strong> को (${ym(M, 'hi')} बाद) <strong>${inr(a.value * 2, 'hi')}</strong> मिलेंगे। ब्याज ${inr(a.value, 'hi')} रहेगा।`] },
      { id: 'early', h2: en ? `${a.en} KVP: value if withdrawn early` : `${a.hi} KVP: समय से पहले निकासी पर राशि`,
        table: [[en ? 'Withdraw after' : 'निकासी का समय', en ? 'Approx. value' : 'अनुमानित राशि'], ...[30, 60, 84, 96].filter((m) => m < M).map((m) => [ym(m, lang), inr(w(m), lang)]), [`${ym(M, lang)} (${en ? 'maturity' : 'परिपक्वता'})`, inr(a.value * 2, lang)]],
        p: [en ? 'Early values count completed years only and are indicative. Early withdrawal is possible only after 30 months.' : 'निकासी की राशि केवल पूरे हो चुके वर्ष गिनती है और अनुमानित है। समय से पहले निकासी 30 महीने बाद ही संभव है।'] },
    );
  }
  if (route.key === 'early') {
    out.push(
      en
        ? { id: 'rules', h2: 'KVP early withdrawal rules', p: [
            'Premature encashment of Kisan Vikas Patra is allowed after <strong>30 months (2.5 years)</strong> from the date of purchase. Before that it is allowed only in special cases such as the death of the holder (or any joint holder) or by court order.',
            'The payout before maturity is lower than the maturity value and grows with each year held. Our calculator credits interest for completed years at the rate of your purchase quarter, which gives a cautious estimate. Your post office will pay as per India Post’s schedule.'] }
        : { id: 'rules', h2: 'KVP समय से पहले निकासी के नियम', p: [
            'किसान विकास पत्र की समय से पहले निकासी खरीद की तारीख से <strong>30 महीने (2.5 साल)</strong> बाद ही मिलती है। इससे पहले केवल खास मामलों, जैसे धारक (या किसी संयुक्त धारक) की मृत्यु या अदालत के आदेश, में अनुमति है।',
            'परिपक्वता से पहले मिलने वाली राशि परिपक्वता राशि से कम होती है और हर साल बढ़ती जाती है। हमारा कैलकुलेटर खरीद की तिमाही की दर पर केवल पूरे वर्षों का ब्याज जोड़ता है, जो सावधानी भरा अनुमान देता है। पोस्ट ऑफिस इंडिया पोस्ट की तालिका के अनुसार भुगतान करेगा।'] },
      { id: 'tbl', h2: en ? `Value of ${inr(100000, 'en')} by year of withdrawal` : `${inr(100000, 'hi')} की निकासी के साल के अनुसार राशि`,
        table: [[en ? 'Withdraw after' : 'निकासी का समय', en ? 'Approx. value' : 'अनुमानित राशि', en ? 'Interest' : 'ब्याज'], ...cur.early.map((e) => [ym(e.months, lang), inr(e.value, lang), inr(e.value - 100000, lang)])] },
    );
  }
  if (route.key === 'post') {
    out.push(
      en
        ? { id: 'buy', h2: 'How to buy KVP at a post office', ol: [
            'Check the current rate for the quarter (it is on this page and on the India Post website).',
            'Visit a post office that issues KVP and ask for the application form.',
            'Fill in your details, nominee and the amount. A joint holding or a guardian for a minor can be set up on the form.',
            'Attach identity and address proof (such as Aadhaar), a passport-size photo, and PAN where required.',
            'Pay the amount as accepted by the post office and collect the certificate or receipt. Keep it safe, because you need it to encash.'] }
        : { id: 'buy', h2: 'पोस्ट ऑफिस से KVP कैसे खरीदें', ol: [
            'इस तिमाही की दर देखें (यह इस पेज पर और इंडिया पोस्ट की वेबसाइट पर है)।',
            'KVP जारी करने वाले पोस्ट ऑफिस में जाकर आवेदन पत्र माँगें।',
            'अपना विवरण, नॉमिनी और राशि भरें। फ़ॉर्म में संयुक्त धारक या नाबालिग के लिए अभिभावक का विकल्प होता है।',
            'पहचान और पते का प्रमाण (जैसे आधार), पासपोर्ट साइज़ फ़ोटो और ज़रूरत हो तो PAN लगाएँ।',
            'पोस्ट ऑफिस जिस तरीके से स्वीकार करे उससे राशि जमा करें और प्रमाणपत्र या रसीद लें। इसे संभालकर रखें, भुनाने में काम आएगी।'] },
    );
  }
  if (route.key === 'about') {
    out.push(
      en ? { id: 'method', h2: 'How the calculator works', p: [
        `Every result is computed from two fixed inputs for the quarter in which the certificate is bought: the interest rate and the number of months to double. For ${q.label} these are ${R}% and ${M} months, as listed on India Post’s savings schemes page.`,
        'Year-wise values use Investment × (1 + rate)^years. At maturity the value is exactly twice the investment. Early-withdrawal values are estimates that credit interest for completed years only.',
        'The calculator does not know about taxes, TDS, nominee changes or any rule change announced after the last update date shown on each page.'] }
      : { id: 'method', h2: 'कैलकुलेटर कैसे काम करता है', p: [
        `हर नतीजा खरीद की तिमाही के दो तय आँकड़ों से निकलता है: ब्याज दर और दोगुना होने के महीने। ${q.labelHi} के लिए ये ${R}% और ${M} महीने हैं, जैसा इंडिया पोस्ट के बचत योजना पेज पर लिखा है।`,
        'साल-दर-साल राशि निवेश × (1 + दर)^वर्ष से निकलती है। परिपक्वता पर राशि ठीक दोगुनी होती है। समय से पहले निकासी की राशि अनुमान है जो केवल पूरे वर्षों का ब्याज जोड़ती है।',
        'कैलकुलेटर कर, TDS, नॉमिनी बदलाव या हर पेज पर दी गई अंतिम अपडेट तारीख के बाद घोषित किसी नियम-परिवर्तन का हिसाब नहीं रखता।'] },
      en ? { id: 'update', h2: 'When this site is updated', p: [
        'The Ministry of Finance announces rates each quarter. We check the India Post page when a new quarter starts, update the rate and the “last updated” date together, and note any change in rules. The date on a page changes only when something on it actually changes.'] }
      : { id: 'update', h2: 'यह साइट कब अपडेट होती है', p: [
        'वित्त मंत्रालय हर तिमाही दरें घोषित करता है। नई तिमाही शुरू होने पर हम इंडिया पोस्ट का पेज देखकर दर और “अंतिम अपडेट” की तारीख एक साथ बदलते हैं और नियम में बदलाव हो तो दर्ज करते हैं। पेज की तारीख तभी बदलती है जब उसमें कुछ सचमुच बदला हो।'] },
      en ? { id: 'src', h2: 'Sources', p: [`Rate and doubling period: <a href="${site.sourceUrl}" rel="noopener">India Post – Savings schemes</a>, page last updated 23 November 2026. Other post office scheme rates on the rate page come from the same page.`, 'Early-withdrawal values and eligibility notes are general guidance, not the official schedule.'] }
      : { id: 'src', h2: 'स्रोत', p: [`दर और दोगुना होने की अवधि: <a href="${site.sourceUrl}" rel="noopener">इंडिया पोस्ट – बचत योजनाएँ</a>, पेज अंतिम बार 23 नवंबर 2026 को अपडेट। दर वाले पेज पर बाकी पोस्ट ऑफिस योजनाओं की दरें भी इसी पेज से हैं।`, 'समय से पहले निकासी की राशि और पात्रता की बातें सामान्य मार्गदर्शन हैं, आधिकारिक तालिका नहीं।'] },
    );
  }
  return out;
}

export const otherSmallSavings = [
  { name: 'SCSS', nameHi: 'SCSS (वरिष्ठ नागरिक)', rate: 8.2 },
  { name: 'Sukanya (SSY)', nameHi: 'सुकन्या समृद्धि', rate: 8.2 },
  { name: 'NSC (5 yr)', nameHi: 'NSC (5 वर्ष)', rate: 7.7 },
  { name: 'KVP', nameHi: 'KVP', rate: 7.5, highlight: true },
  { name: 'MSSC', nameHi: 'महिला सम्मान', rate: 7.5 },
  { name: 'MIS', nameHi: 'मासिक आय (MIS)', rate: 7.4 },
  { name: 'PPF', nameHi: 'PPF', rate: 7.1 },
  { name: 'RD (5 yr)', nameHi: 'RD (5 वर्ष)', rate: 6.7 },
  { name: 'Savings a/c', nameHi: 'बचत खाता', rate: 4.0 },
];
