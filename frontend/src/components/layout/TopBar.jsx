import { useState, useEffect } from 'react';
import { Search, Menu } from 'lucide-react';
import useFilterStore from '../../store/filterStore.js';

export default function TopBar({ user, onMenuClick }) {
  const { searchQuery, setSearch } = useFilterStore();
  const [inputValue, setInputValue] = useState(searchQuery);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearch(inputValue), 300);
    return () => clearTimeout(timer);
  }, [inputValue, setSearch]);

  return (
    <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shrink-0">
      <button
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
        onClick={onMenuClick}
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Поиск..."
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 rounded-lg border-0 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {user && (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm text-gray-600 hidden sm:block">
            {user.first_name}
          </span>
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
            {user.first_name?.[0] || '?'}
          </div>
        </div>
      )}
    </header>
  );
}
