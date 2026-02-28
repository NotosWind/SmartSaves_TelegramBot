const ogs = require('open-graph-scraper');

/**
 * Fetches Open Graph metadata from a URL.
 * Returns {} on any error — never blocks the save operation.
 */
async function fetchLinkMeta(rawUrl) {
  if (!rawUrl) return {};
  // Normalize URL — add https:// if missing
  const url = rawUrl.startsWith('http') ? rawUrl : 'https://' + rawUrl;
  try {
    const { result } = await ogs({ url, timeout: 5000 });
    if (!result.success) return {};

    return {
      title: result.ogTitle || result.twitterTitle || '',
      description: result.ogDescription || result.twitterDescription || '',
      image: result.ogImage?.[0]?.url || result.twitterImage?.[0]?.url || '',
      domain: new URL(url).hostname,
      favicon: `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`,
    };
  } catch {
    return {};
  }
}

module.exports = fetchLinkMeta;
