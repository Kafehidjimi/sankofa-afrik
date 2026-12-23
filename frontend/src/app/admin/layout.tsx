'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  BarChart3,
  
  Building2,
  CreditCard,
  FileCheck2,
  Gauge,
  HandCoins,
  HelpCircle,
  Home,
  LogOut,
  PiggyBank,
  
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';

const menu = [
  { label: 'Dashboard', href: '/admin', icon: Gauge },
  { label: 'Utilisateurs', href: '/admin/users', icon: Users },
  { label: 'Biens', href: '/admin/properties', icon: Building2 },
  { label: 'Investissements', href: '/admin/investments', icon: BarChart3 },
  { label: 'Copropriétés', href: '/admin/coproprietes', icon: HandCoins },
  { label: 'AG Copropriété', href: '/admin/coproprietes/assemblees', icon: FileCheck2 },
 { label: 'Épargne Pierre', href: '/admin/epargne-pierre', icon: PiggyBank },
  { label: 'Paiements', href: '/admin/payments', icon: CreditCard },
  { label: 'Documents', href: '/admin/kyc', icon: FileCheck2 },
  { label: 'Notaires', href: '/admin/notaries', icon: ShieldCheck },
  { label: 'Dossiers notaire', href: '/admin/notary-assignments', icon: FileCheck2 },
  { label: 'Contrats', href: '/admin/contracts', icon: FileCheck2 },
 {
  label: 'Promoteurs',
  href: '/admin/promoters',
  icon: Building2,
},

  { label: 'Support', href: '/admin/support', icon: HelpCircle },
  { label: 'Comptabilité', href: '/admin/accounting', icon: CreditCard },
  { label: 'CMS Site', href: '/admin/cms', icon: FileCheck2 },
  { label: 'Photos du site', href: '/admin/cms/photos', icon: FileCheck2 },
  { label: 'Audit', href: '/admin/audit', icon: ShieldCheck },
  { label: 'Paramètres', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  function logout() {
    localStorage.removeItem('sankofa_user');
    localStorage.removeItem('sankofa_token');
    window.location.href = '/login';
  }

  return (
    <main className="min-h-screen bg-[#f5f7f9] text-sankofa-navy">
      <div className="flex min-h-screen">
        <aside className="sidebar-dark hidden w-[260px] shrink-0 flex-col px-4 py-5 text-white lg:flex">
          <Link href="/" className="mb-8 flex items-center gap-3 px-2">
            <img
              src="/brand/logo-white.png"
              alt="Sankofa Afrik"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <nav className="space-y-1.5">
            {menu.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + '/');

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
                    active
                      ? 'bg-white/12 text-white shadow-inner'
                      : 'text-white/78 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={logout}
            className="mt-auto flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-black text-white/90 hover:bg-white/10"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <aside className="sidebar-dark absolute left-0 top-0 flex h-full w-[260px] flex-col overflow-y-auto px-4 py-5 text-white" onClick={e => e.stopPropagation()}>
              <nav className="space-y-1">
                {menu.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link key={item.label} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${active ? 'bg-white/12 text-white' : 'text-white/78'}`}>
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <button onClick={logout} className="mt-6 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-black text-white/90 hover:bg-white/10">
                <LogOut size={18} /> Déconnexion
              </button>
            </aside>
          </div>
        )}

        <section className="flex-1 overflow-hidden">
          <header className="sticky top-0 z-10 flex h-[74px] items-center justify-between border-b border-slate-200 bg-white/92 px-5 backdrop-blur lg:px-8">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setMobileOpen(o => !o)} aria-label="Ouvrir le menu" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white lg:hidden">
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-sankofa-red">
                Administration
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-sankofa-blue text-sm font-black text-white">
                  SA
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-black">Admin</p>
                  <p className="text-xs text-slate-500">Sankofa Afrik</p>
                </div>
              </div>
            </div>
          </header>

          <div className="p-5 lg:p-8">{children}</div>
        </section>
      </div>
    </main>
  );
}
