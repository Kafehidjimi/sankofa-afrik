'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  FileText,
  Headphones,
  Home,
  Landmark,
  Lock,
  Search,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getStoredUser, type SankofaUser } from '@/lib/auth';

const items = [
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { label: 'Marketplace', href: '/marketplace', icon: Home },
  { label: 'Mes achats', href: '/mes-achats', icon: Building2 },
  { label: 'Mes investissements', href: '/mes-investissements', icon: TrendingUp },
  { label: 'Mes copropriétés', href: '/mon-espace-copropriete', icon: Users },
  { label: 'Épargne Pierre', href: '/epargne-pierre', icon: Wallet },
  { label: 'Mes revenus', href: '/mes-revenus', icon: Landmark },
  { label: 'Mes paiements', href: '/mes-paiements', icon: CreditCard },
  { label: 'Comptes séquestres', href: '/mes-comptes-sequestres', icon: Lock },
  { label: 'Mes documents', href: '/mes-documents', icon: FileText },
  { label: 'Support', href: '/support', icon: Headphones },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Lu après l'affichage pour éviter une différence entre le serveur et le navigateur
  const [user, setUser] = useState<SankofaUser | null>(null);
  useEffect(() => { setUser(getStoredUser()); }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-sankofa-navy">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] bg-[#0b3140] text-white lg:block">
        <div className="flex h-28 items-center px-7">
           <img
              src="/brand/logo-white.png"
              alt="Sankofa Afrik"
              className="h-14 w-auto object-contain"
            />
        </div>

        <nav className="space-y-2 px-4">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-black transition',
                  active ? 'bg-white/15 text-white' : 'text-white/90 hover:bg-white/10',
                ].join(' ')}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-24 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur lg:px-10">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">
              Espace client
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 md:flex">
              <Search size={18} className="text-slate-400" />
              <input
                placeholder="Rechercher..."
                className="w-40 bg-transparent text-sm outline-none"
              />
            </div>

            <button className="relative rounded-2xl border border-slate-200 bg-white p-3">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-sankofa-red" />
            </button>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sankofa-blue font-black text-white">
                {(user?.name || 'CS').slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-black">{user?.name || 'Client Sankofa'}</p>
                <p className="text-xs text-slate-500">Client Sankofa Afrik</p>
              </div>
            </div>
          </div>
        </header>

        <main className="px-5 py-8 lg:px-12">{children}</main>
      </div>
    </div>
  );
}
