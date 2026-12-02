'use client';

import { useEffect, useState } from 'react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { Landmark, TrendingUp, Calendar, Wallet } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { formatCurrency } from '@/features/property/services/propertyService';

type RevenueLine = {
  id: string;
  source: string;
  type: 'INVESTMENT' | 'COOWNERSHIP';
  invested: number;
  roi: number;
  monthlyEstimate: number;
  annualEstimate: number;
};

// ── Données de démonstration ───────────────────────────────
const fallbackLines: RevenueLine[] = [
  { id: '1', source: 'Immeuble Sankofa Yopougon',    type: 'INVESTMENT', invested: 5000000,  roi: 12, monthlyEstimate: 50000,  annualEstimate: 600000  },
  { id: '2', source: 'Résidence Bassam - Parts',     type: 'INVESTMENT', invested: 10000000, roi: 9,  monthlyEstimate: 75000,  annualEstimate: 900000  },
  { id: '3', source: 'Résidence Les Jardins - Copro',type: 'COOWNERSHIP',invested: 8000000,  roi: 7.5,monthlyEstimate: 50000,  annualEstimate: 600000  },
];

export default function MesRevenusPage() {
  const [lines, setLines]   = useState<RevenueLine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) {
      window.location.href = '/login';
      return;
    }
    // Données de démonstration — à remplacer par un appel API
    setTimeout(() => {
      setLines(fallbackLines);
      setLoading(false);
    }, 500);
  }, []);

  const totalMonthly  = lines.reduce((s, l) => s + l.monthlyEstimate, 0);
  const totalAnnual   = lines.reduce((s, l) => s + l.annualEstimate, 0);
  const totalInvested = lines.reduce((s, l) => s + l.invested, 0);
  const avgRoi        = totalInvested > 0 ? (totalAnnual / totalInvested) * 100 : 0;

  if (loading) {
    return (
      <ClientDashboardShell title="Mes revenus">
        <div className="flex h-64 items-center justify-center">
          <p className="font-bold text-slate-400">Calcul de vos revenus...</p>
        </div>
      </ClientDashboardShell>
    );
  }

  return (
    <ClientDashboardShell title="Mes revenus">
      <div className="space-y-6">

        {/* ── Avertissement ── */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-700">
            ⚠️ Ces montants sont des estimations basées sur le rendement prévisionnel.
            Les revenus réels seront confirmés par l'administration.
          </p>
        </div>

        {/* ── Stats ── */}
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { label: 'Revenu mensuel estimé',  value: formatCurrency(totalMonthly),  icon: Wallet,     color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Revenu annuel estimé',   value: formatCurrency(totalAnnual),   icon: Calendar,   color: 'bg-blue-50 text-sankofa-blue'   },
            { label: 'Capital investi',         value: formatCurrency(totalInvested), icon: Landmark,   color: 'bg-purple-50 text-purple-600'   },
            { label: 'Rendement moyen',         value: `${avgRoi.toFixed(1)}%`,       icon: TrendingUp, color: 'bg-amber-50 text-amber-600'     },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="mt-2 text-xl font-black text-sankofa-navy">{stat.value}</p>
                  </div>
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                    <Icon size={22}/>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Tableau ── */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-sankofa-navy">Détail par source de revenu</h2>

          {lines.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
              <Landmark size={36} className="mx-auto text-slate-300 mb-3"/>
              <p className="font-bold text-slate-500">Aucun revenu pour le moment.</p>
              <p className="mt-1 text-sm text-slate-400">
                Investissez dans un projet ou une copropriété pour générer des revenus.
              </p>
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3">Source</th>
                    <th className="py-3">Type</th>
                    <th className="py-3">Capital investi</th>
                    <th className="py-3">Rendement</th>
                    <th className="py-3">Revenu mensuel</th>
                    <th className="py-3">Revenu annuel</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map(line => (
                    <tr key={line.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                      <td className="py-4 font-black text-sankofa-navy">{line.source}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${
                          line.type === 'INVESTMENT' ? 'bg-blue-50 text-sankofa-blue' : 'bg-purple-50 text-purple-600'
                        }`}>
                          {line.type === 'INVESTMENT' ? 'Investissement' : 'Copropriété'}
                        </span>
                      </td>
                      <td className="py-4 text-slate-600">{formatCurrency(line.invested)}</td>
                      <td className="py-4 font-bold text-amber-600">{line.roi.toFixed(1)}%</td>
                      <td className="py-4 font-black text-sankofa-green">{formatCurrency(line.monthlyEstimate)}</td>
                      <td className="py-4 font-black text-sankofa-navy">{formatCurrency(line.annualEstimate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Répartition ── */}
        {lines.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-sankofa-navy">Répartition par source</h2>
            <div className="mt-5 space-y-3">
              {lines.map(line => {
                const pct = totalMonthly > 0 ? (line.monthlyEstimate / totalMonthly) * 100 : 0;
                return (
                  <div key={line.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-700">{line.source}</span>
                      <span className="font-black text-sankofa-green">{formatCurrency(line.monthlyEstimate)}/mois</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-sankofa-green transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </ClientDashboardShell>
  );
}