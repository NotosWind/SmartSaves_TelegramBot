import ItemCard from './ItemCard.jsx';
import { Loader2 } from 'lucide-react';

export default function ItemGrid({ items, isLoading, error, onDelete }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        <Loader2 size={24} className="animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-48 text-red-400 text-sm">
        Ошибка загрузки: {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400 text-center">
        <p className="text-4xl mb-2">🗂</p>
        <p className="text-sm">Ничего не найдено</p>
        <p className="text-xs mt-1">Отправь что-нибудь боту с #тегом</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map(item => (
        <ItemCard key={item.id} item={item} onDelete={onDelete} />
      ))}
    </div>
  );
}
