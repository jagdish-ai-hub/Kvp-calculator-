// Puts a newline between every pair of adjacent tags. HTML compression and string-built markup
// remove the whitespace between elements, so a crawler or snippet builder that flattens the markup
// reads neighbouring words as one ("CalculatorInterest rate"). Whitespace between tags never changes
// how the page renders in flex/grid/table contexts, which is where all of this site's markup sits.
const SKIP = /(<(?:script|style|pre|textarea)\b[\s\S]*?<\/(?:script|style|pre|textarea)>)/gi;

export function spaceTags(html) {
  return html.split(SKIP).map((part, i) => (i % 2 ? part : part.replace(/>(?=<)/g, '>\n'))).join('');
}
