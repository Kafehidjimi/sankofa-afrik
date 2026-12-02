'use client';

import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { Wallet, Building2, Users, TrendingUp, CheckCircle2, FileText } from 'lucide-react';

export default function DashboardPage() {
  const stats = [
    { title: 'Valeur portefeuille', value: '25 000 000 FCFA', icon: Wallet, change: '+12.0% ce mois' },
    { title: 'Revenus du mois', value: '350 000 FCFA', icon: TrendingUp, change: '+4.2% ce mois' },
    { title: 'Parts détenues', value: '250', icon: Users, change: 'Dans 5 biens' },
    { title: 'Biens suivis', value: '4', icon: Building2, change: '2 actifs' },
  ];

  return (
    <ClientDashboardShell title="Dashboard Client">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <article key={s.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-500">{s.title}</p>
                  <p className="mt-2 text-2xl font-black text-sankofa-navy">{s.value}</p>
                  <p className="mt-2 text-sm font-black text-emerald-600">{s.change}</p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e7f4f7] text-sankofa-blue"><Icon size={22} /></div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black">Mes opérations</h2>
          <div className="mt-5 space-y-4">
            {[
              ['Villa Riviera', 'Achat direct', 'En validation notaire'],
              ['Résidence Bingerville', 'Copropriété', '15 parts'],
              ['Programme Bassam', 'Investissement', 'Distribution trimestrielle'],
            ].map(([name, type, status]) => (
              <div key={name} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sankofa-blue shadow-sm"><FileText size={18}/></div><div><p className="font-black">{name}</p><p className="text-sm text-slate-500">{type}</p></div></div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-sankofa-green">{status}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black">Garanties & sécurité</h2>
          <div className="mt-5 space-y-4 text-sm text-slate-600">
            {['Compte séquestre', 'Validation KYC', 'Notaire partenaire', 'Audit documentaire', 'Suivi des paiements'].map((item) => (
              <div key={item} className="flex items-center gap-3"><CheckCircle2 className="text-emerald-600" size={18}/><span className="font-bold">{item}</span></div>
            ))}
          </div>
        </section>
      </div>
    </ClientDashboardShell>
  );
}
