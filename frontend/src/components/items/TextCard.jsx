import { useState } from 'react';
import CardBase from './CardBase.jsx';
import { AlignLeft } from 'lucide-react';

export default function TextCard({ item, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const text = item.content || '';
  const isLong = text.length > 200;

  return (
    <CardBase item={item} onDelete={onDelete}>
      <div className="px-3 pt-3 pb-1 flex gap-2">
        <AlignLeft size={16} className="text-gray-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className={`text-sm text-gray-700 leading-relaxed whitespace-pre-wrap ${expanded ? '' : 'line-clamp-4'}`}>
            {text}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="text-xs text-blue-500 mt-0.5 hover:underline"
            >
              {expanded ? 'Свернуть' : 'Читать полностью'}
            </button>
          )}
        </div>
      </div>
    </CardBase>
  );
}
