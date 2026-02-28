import CardBase from './CardBase.jsx';
import { FileText, FileImage, FileVideo, File, Download } from 'lucide-react';

function fileIcon(mimeType = '') {
  if (mimeType.startsWith('image/')) return FileImage;
  if (mimeType.startsWith('video/')) return FileVideo;
  if (mimeType.includes('pdf') || mimeType.includes('text')) return FileText;
  return File;
}

function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentCard({ item, onDelete }) {
  const m = item.metadata || {};
  const Icon = fileIcon(m.mime_type);

  return (
    <CardBase item={item} onDelete={onDelete}>
      <div className="flex items-center gap-3 px-3 pt-3 pb-1">
        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <Icon size={20} className="text-blue-600" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-800 truncate">{m.file_name || 'Документ'}</p>
          {m.file_size > 0 && (
            <p className="text-xs text-gray-400">{formatSize(m.file_size)}</p>
          )}
        </div>
        {m.file_id && (
          <a
            href={`/api/files/${m.file_id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors shrink-0"
          >
            <Download size={16} />
          </a>
        )}
      </div>

      {item.caption && (
        <p className="px-3 py-1 text-xs text-gray-500 line-clamp-2">{item.caption}</p>
      )}
    </CardBase>
  );
}
