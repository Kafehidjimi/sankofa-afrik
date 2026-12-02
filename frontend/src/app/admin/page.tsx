'use client';

import { useEffect } from 'react';
import { getStoredUser, isAdminUser } from '@/lib/auth';
import { LogoutButton } from '@/components/dashboard/LogoutButton';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Gauge,
  HandCoins,
  Home,
  LifeBuoy,
  Menu,
  MessageSquareText,
  MoreHorizontal,
  PiggyBank,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

const menu = [
  { label: "Dashboard", icon: Gauge, active: true },
  { label: "Utilisateurs", icon: Users },
  { label: "Biens", icon: Building2 },
  { label: "Investissements", icon: BarChart3 },
  { label: "Copropriétés", icon: HandCoins },
  { label: "Épargne Pierre", icon: PiggyBank },
  { label: "Paiements", icon: CreditCard },
  { label: "Documents", icon: FileCheck2 },
  { label: "Notaires", icon: ShieldCheck },
  { label: "Promoteurs", icon: Home },
  { label: "Support", icon: LifeBuoy },
  { label: "Comptabilité", icon: CreditCard },
  { label: "Audit", icon: ShieldCheck },
  { label: "Paramètres", icon: Settings },
];

const kpis = [
  { title: "Utilisateurs", value: "25 000", change: "+12.5%", icon: Users },
  { title: "Biens", value: "4 500", change: "+8.2%", icon: Building2 },
  { title: "Encours total", value: "12,5 Mds FCFA", change: "+16.3%", icon: BarChart3 },
  { title: "Commissions", value: "250 M FCFA", change: "+10.1%", icon: HandCoins },
];

const bars = [42, 58, 64, 61, 86, 72];
const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];

const activities = [
  { label: "Nouvel utilisateur inscrit", time: "Il y a 5 minutes", icon: Users },
  { label: "Nouveau bien ajouté", time: "Il y a 15 minutes", icon: Building2 },
  { label: "Paiement reçu", time: "Il y a 30 minutes", icon: CreditCard },
  { label: "Document validé", time: "Il y a 45 minutes", icon: FileCheck2 },
];

const alerts = [
  "5 paiements en attente",
  "3 documents à valider",
  "2 litiges ouverts",
];

export default function AdminDashboardPage() {
  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    if (!isAdminUser(user)) {
      window.location.href = '/dashboard';
    }
  }, []);

return (
  <div className="space-y-6">
    <h1 className="text-3xl font-black text-sankofa-navy">
      Dashboard Administrateur
    </h1>

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      {kpis.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{item.title}</p>
                <p className="mt-3 text-3xl font-black">{item.value}</p>
                <p className="mt-2 text-sm font-bold text-emerald-600">{item.change}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-50 text-sankofa-blue">
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black">Revenus mensuels (FCFA)</h2>
        <p className="text-sm text-slate-500">Suivi des revenus encaissés sur les 6 derniers mois</p>

        <div className="mt-8 flex h-64 items-end gap-8 border-b border-slate-100 px-6">
          {bars.map((bar, index) => (
            <div key={months[index]} className="flex flex-1 flex-col items-center gap-3">
              <div className="w-full rounded-t-xl bg-sankofa-blue" style={{ height: `${bar}%` }} />
              <span className="text-xs font-bold text-slate-500">{months[index]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <h2 className="text-xl font-black text-sankofa-navy">
    Répartition des investissements
  </h2>

  <div className="mt-8 grid grid-cols-[220px_1fr] items-center gap-8">
    <div className="relative grid h-44 w-44 place-items-center rounded-full bg-[conic-gradient(#08748A_0_40%,#3b82f6_40%_70%,#ef1d2d_70%_90%,#0f3446_90%_100%)]">
      <div className="grid h-24 w-24 place-items-center rounded-full bg-white">
        <span className="text-2xl font-black text-sankofa-navy">100%</span>
      </div>
    </div>

    <div className="space-y-4 text-sm font-bold">
      <div className="flex items-center justify-between gap-8">
        <span className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#08748A]" />
          Investissements
        </span>
        <span>40%</span>
      </div>

      <div className="flex items-center justify-between gap-8">
        <span className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#3b82f6]" />
          Copropriétés
        </span>
        <span>30%</span>
      </div>

            <div className="flex items-center justify-between gap-8">
        <span className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#ef1d2d]" />
          Épargne Pierre
        </span>
        <span>20%</span>
      </div>

      <div className="flex items-center justify-between gap-8">
        <span className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#0f3446]" />
          Achats
        </span>
        <span>10%</span>
      </div>
    </div>
  </div>
</div>
    </div>

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black">Activités récentes</h2>
        <div className="mt-5 space-y-3">
          {activities.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <Icon size={18} className="text-sankofa-blue" />
                  <span className="font-bold">{item.label}</span>
                </div>
                <span className="text-sm text-slate-500">{item.time}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black">Alertes</h2>
        <div className="mt-5 space-y-3">
          {alerts.map((item) => (
            <div key={item} className="rounded-xl border border-red-100 bg-red-50 p-4 font-bold text-red-700">
              {item}
            </div>
          ))}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 font-bold text-emerald-700">
            Système opérationnel et synchronisé
          </div>
        </div>
      </div>
    </div>
  </div>
);
}
