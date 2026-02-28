import CardBase from './CardBase.jsx';
import { Video } from 'lucide-react';

function formatDuration(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VideoCard({ item, onDelete }) {
  const m = item.metadata || {};

  return (
    <CardBase item={item} onDelete={onDelete}>
      <a
        href={`/api/files/${m.file_id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="relative w-full aspect-video bg-gray-900 flex items-center justify-center overflow-hidden block"
      >
        {m.thumb_cdn_url ? (
          <img
            src={m.thumb_cdn_url}
            alt="Превью"
            className="w-full h-full object-cover"
            onError={e => { e.target.style.display = 'none'; }}
          />
        ) : (
          <Video size={32} className="text-gray-500" />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/40 transition-colors">
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
            <Video size={20} className="text-gray-800 ml-1" />
          </div>
        </div>
        {m.duration > 0 && (
          <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
            {formatDuration(m.duration)}
          </span>
        )}
      </a>

      {item.caption && (
        <p className="px-3 pt-2 text-sm text-gray-600 line-clamp-2">{item.caption}</p>
      )}
    </CardBase>
  );
}
