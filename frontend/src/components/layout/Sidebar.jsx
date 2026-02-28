import { X, Link, FileText, Image, Video, Mic, AlignLeft, Folder, Tag } from 'lucide-react';
import useFilterStore from '../../store/filterStore.js';

const TYPE_FILTERS = [
  { type: null, label: 'Все', icon: Folder },
  { type: 'link', label: 'Ссылки', icon: Link },
  { type: 'document', label: 'Документы', icon: FileText },
  { type: 'image', label: 'Фото', icon: Image },
  { type: 'video', label: 'Видео', icon: Video },
  { type: 'voice', label: 'Голосовые', icon: Mic },
  { type: 'text', label: 'Тексты', icon: AlignLeft },
];

export default function Sidebar({ tags, stats, onClose }) {
  const { activeType, activeTag, activeCategory, setType, setTag, setCategory } = useFilterStore();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
        <span className="font-semibold text-gray-800">📂 SmartSaves</span>
        <button className="lg:hidden p-1 rounded-lg hover:bg-gray-100" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* Type filters */}
        <div className="px-3 mb-1">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 py-1">Тип</p>
          {TYPE_FILTERS.map(({ type, label, icon: Icon }) => {
            const count = type ? (stats.byType?.[type] || 0) : stats.total;
            const isActive = activeType === type && !activeTag && !activeCategory;
            return (
              <button
                key={label}
                onClick={() => setType(type)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon size={15} />
                  {label}
                </span>
                {count > 0 && (
                  <span className="text-xs text-gray-400">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="px-3 mt-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 py-1">Теги</p>
            <div className="flex flex-wrap gap-1.5 px-2 py-1">
              {tags.map(({ tag, count }) => (
                <button
                  key={tag}
                  onClick={() => setTag(tag)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    activeTag === tag
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  #{tag}
                  <span className="opacity-60">{count}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
