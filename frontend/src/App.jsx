import { useEffect, useState } from 'react';
import AppShell from './components/layout/AppShell.jsx';
import { setInitData } from './api/client.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      const u = tg.initDataUnsafe?.user;
      if (u) setUser(u);
      // Pass raw initData to axios for server-side verification
      if (tg.initData) setInitData(tg.initData);
    }
    setReady(true);
  }, []);

  if (!ready) return null;

  return <AppShell user={user} />;
}
