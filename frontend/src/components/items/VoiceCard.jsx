import CardBase from './CardBase.jsx';
import { Mic, Music, Play } from 'lucide-react';

function formatDuration(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VoiceCard({ item, onDelete }) {
  const m = item.metadata || {};
  const isAudio = m.title || m.performer;

  return (
    <CardBase item={item} onDelete={onDelete}>
      <div className="flex items-center gap-3 px-3 pt-3 pb-1">
        <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
          {isAudio
            ? <Music size={20} className="text-purple-600" />
            : <Mic size={20} className="text-purple-600" />
          }
        </div>
        <div className="min-w-0">
          {isAudio ? (
            <>
              <p className="text-sm font-medium text-gray-800 truncate">{m.title || 'Аудио'}</p>
              {m.performer && <p className="text-xs text-gray-400 truncate">{m.performer}</p>}
            </>
          ) : (
            <p className="text-sm font-medium text-gray-800">Голосовое</p>
          )}
          {m.duration > 0 && (
            <p className="text-xs text-gray-400">{formatDuration(m.duration)}</p>
          )}
        </div>
        {m.file_id && (
          <a
            href={`/api/files/${m.file_id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="p-2 rounded-lg text-purple-500 hover:bg-purple-50 transition-colors shrink-0"
          >
            <Play size={16} />
          </a>
        )}
      </div>

      {item.caption && (
        <p className="px-3 py-1 text-xs text-gray-500 line-clamp-2">{item.caption}</p>
      )}
    </CardBase>
  );
}
