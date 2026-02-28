import { useState } from 'react';
import { Trash2, QrCode } from 'lucide-react';
import { deleteItem } from '../../api/client.js';
import useFilterStore from '../../store/filterStore.js';
import QRModal from '../QRModal.jsx';

export default function CardBase({ item, children, onDelete }) {
  const { setTag } = useFilterStore();
  const [showQR, setShowQR] = useState(false);

  async function handleDelete(e) {
    e.stopPropagation();
    if (!confirm('Удалить?')) return;
    try {
      await deleteItem(item.id);
      onDelete?.();
    } catch {}
  }

  const date = new Date(item.created_at).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short',
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      {children}

      <div className="px-3 pb-3 flex flex-col gap-2">
        {/* Tags */}
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {item.tags.map(tag => (
              <button
                key={tag}
                onClick={() => setTag(tag)}
                className="px-2 py-0.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 rounded-full text-xs text-gray-600 transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">{date}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={e => { e.stopPropagation(); setShowQR(true); }}
              className="p-1 rounded-lg text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              title="Сгенерировать QR-код"
            >
              <QrCode size={14} />
            </button>
            <button
              onClick={handleDelete}
              className="p-1 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {showQR && (
        <QRModal text={item.content} onClose={() => setShowQR(false)} />
      )}
    </div>
  );
}
