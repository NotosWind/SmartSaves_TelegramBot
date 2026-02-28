import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';
import ItemGrid from '../items/ItemGrid.jsx';
import { useItems } from '../../hooks/useItems.js';
import { useTags } from '../../hooks/useTags.js';
import { Menu } from 'lucide-react';

export default function AppShell({ user }) {
  const userId = user ? String(user.id) : null;
  const { data, isLoading, error, refetch } = useItems(userId);
  const { tags, stats } = useTags(userId);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-200 ease-in-out
        lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar tags={tags} stats={stats} onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar user={user} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4">
          {!userId && (
            <div className="flex items-center justify-center h-full text-gray-400 text-center">
              <div>
                <p className="text-4xl mb-2">📂</p>
                <p>Открой это приложение через Telegram-бота</p>
              </div>
            </div>
          )}
          {userId && (
            <ItemGrid items={data} isLoading={isLoading} error={error} onDelete={refetch} />
          )}
        </main>
      </div>
    </div>
  );
}
