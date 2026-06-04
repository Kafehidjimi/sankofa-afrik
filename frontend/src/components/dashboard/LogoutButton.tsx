'use client';

import { LogOut } from 'lucide-react';
import { clearSession } from '@/lib/auth';

export function LogoutButton({ className = '' }: { className?: string }) {
  const logout = () => {
    clearSession();
    window.location.href = '/login';
  };

  return (
    <button onClick={logout} className={className || 'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white'}>
      <LogOut size={18} />
      Déconnexion
    </button>
  );
}
