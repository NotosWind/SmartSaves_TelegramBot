import CardBase from './CardBase.jsx';

function safeDomain(url) {
  try {
    const full = url.startsWith('http') ? url : 'https://' + url;
    return new URL(full).hostname;
  } catch {
    return url;
  }
}

export default function LinkCard({ item, onDelete }) {
  const m = item.metadata || {};

  return (
    <CardBase item={item} onDelete={onDelete}>
      {/* OG image */}
      {m.image && (
        <a href={item.content} target="_blank" rel="noopener noreferrer">
          <img
            src={m.image}
            alt={m.title || ''}
            className="w-full aspect-video object-cover"
            onError={e => { e.target.style.display = 'none'; }}
          />
        </a>
      )}

      <div className="px-3 pt-3">
        {/* Domain + favicon */}
        <div className="flex items-center gap-1.5 mb-1">
          {m.favicon && (
            <img src={m.favicon} alt="" className="w-4 h-4 rounded-sm" />
          )}
          <span className="text-xs text-gray-400 truncate">{m.domain || safeDomain(item.content)}</span>
        </div>

        {/* Title */}
        <a
          href={item.content}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-gray-800 hover:text-blue-600 line-clamp-2 block mb-1"
        >
          {m.title || item.content}
        </a>

        {/* Description */}
        {m.description && (
          <p className="text-xs text-gray-500 line-clamp-2">{m.description}</p>
        )}
      </div>
    </CardBase>
  );
}
