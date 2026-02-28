/**
 * Derives a display category from tags.
 * First tag wins; falls back to 'Uncategorized'.
 */
function deriveCategory(tags) {
  if (!tags || tags.length === 0) return 'Uncategorized';
  const tag = tags[0];
  return tag.charAt(0).toUpperCase() + tag.slice(1);
}

module.exports = deriveCategory;
