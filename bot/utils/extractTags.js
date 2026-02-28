/**
 * Extracts hashtags from text.
 * "#work #reading" -> ["work", "reading"]
 */
function extractTags(text = '') {
  // \p{L} matches any Unicode letter (Latin, Cyrillic, etc.), \p{N} any digit
  return [...text.matchAll(/#([\p{L}\p{N}_]+)/gu)].map(m => m[1].toLowerCase());
}

module.exports = extractTags;
