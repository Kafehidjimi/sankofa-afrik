'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { X, Building2, CreditCard, FileText, Gauge, HandCoins, HelpCircle, Home, Landmark, LockKeyhole, Menu, PiggyBank, TrendingUp, Users } from 'lucide-react';
import { getStoredUser, isAdminUser, type SankofaUser } from '@/lib/auth';
import { LogoutButton } from './LogoutButton';

const menu = [
  { label: 'Dashboard',          href: '/dashboard',               icon: Gauge       },
  { label: 'Marketplace',        href: '/marketplace',             icon: Home        },
  { label: 'Mes achats',         href: '/mes-achats',              icon: Building2   },
  { label: 'Mes investissements',href: '/mes-investissements',     icon: TrendingUp  },
  { label: 'Mes copropriétés',   href: '/mon-espace-copropriete',  icon: HandCoins   },
  { label: 'Épargne Pierre',     href: '/epargne-pierre',          icon: PiggyBank   },
  { label: 'Mes revenus',        href: '/mes-revenus',             icon: Landmark    },
  { label: 'Mes paiements',      href: '/mes-paiements',           icon: CreditCard  },
  { label: 'Comptes séquestres', href: '/mes-comptes-sequestres',  icon: LockKeyhole },
  { label: 'Mes documents',      href: '/mes-documents',           icon: FileText    },
  { label: 'Support',            href: '/support',                 icon: HelpCircle  },
];

export function ClientDashboardShell({ children, title = 'Dashboard Client' }: { children: React.ReactNode; title?: string }) {
  const pathname = usePathname();
  const [user, setUser] = useState<SankofaUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const current = getStoredUser();
    if (!current) {
      window.location.href = '/login';
      return;
    }
    if (isAdminUser(current)) {
      window.location.href = '/admin';
      return;
    }
    setUser(current);
  }, []);

  return (
    <main className="min-h-screen bg-[#f5f7f9] text-sankofa-navy">
      <div className="flex min-h-screen">
        <aside className="sidebar-dark hidden w-[260px] shrink-0 flex-col px-4 py-5 text-white lg:flex">
          <Link href="/" className="mb-8 flex items-center gap-3 px-2">
            <img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-14 w-auto object-contain" />
          </Link>
          <nav className="space-y-1.5">
            {menu.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.label} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${active ? 'bg-white/12 text-white shadow-inner' : 'text-white/78 hover:bg-white/8 hover:text-white'}`}>
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto rounded-2xl bg-white/8 p-3">
            <LogoutButton />
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <aside className="sidebar-dark absolute left-0 top-0 flex h-full w-[260px] flex-col overflow-y-auto px-4 py-5 text-white" onClick={e => e.stopPropagation()}>
              <Link href="/" className="mb-6 flex items-center gap-3 px-2">
                <img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-12 w-auto object-contain" />
              </Link>
              <nav className="space-y-1">
                {menu.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link key={item.label} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${active ? 'bg-white/12 text-white' : 'text-white/78'}`}>
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-6 rounded-2xl bg-white/8 p-3"><LogoutButton /></div>
            </aside>
          </div>
        )}

        <section className="flex-1 overflow-hidden">
          <header className="sticky top-0 z-10 flex h-[74px] items-center justify-between border-b border-slate-200 bg-white/92 px-5 backdrop-blur lg:px-8">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setMobileOpen(o => !o)} aria-label="Ouvrir le menu" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white lg:hidden">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-sankofa-red">Espace client</p>
                <h1 className="text-xl font-black lg:text-2xl">{title}</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-sankofa-blue text-sm font-black text-white">{(user?.firstName?.[0] || 'C')}{(user?.lastName?.[0] || '')}</div>
                <div className="hidden leading-tight sm:block"><p className="text-sm font-black">{user?.firstName || 'Client'} {user?.lastName || ''}</p><p className="text-xs text-slate-500">Client Sankofa Afrik</p></div>
              </div>
            </div>
          </header>
          <div className="p-5 lg:p-8">{children}</div>
        </section>
      </div>
    </main>
  );
}
