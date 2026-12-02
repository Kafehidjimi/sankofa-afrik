'use client';

import { useEffect, useState } from 'react';
import {
  Users, Search, RefreshCw, Shield,
  CheckCircle2, XCircle, Clock, UserCheck, Eye
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Types ──────────────────────────────────────────────────
type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  roles: string[];
  status: string;
  kycStatus: string;
  trustScore: number;
  createdAt?: string;
};

// ── Données de démonstration ───────────────────────────────
const fallbackUsers: User[] = [
  { id: '1', firstName: 'Emmanuel', lastName: 'Agani',   email: 'e.agani@mail.com',    phone: '0749781485', roles: ['CLIENT'],      status: 'ACTIVE',    kycStatus: 'VERIFIED', trustScore: 85, createdAt: '2025-01-15' },
  { id: '2', firstName: 'Marie',    lastName: 'Koné',    email: 'm.kone@mail.com',     phone: '0708001234', roles: ['CLIENT'],      status: 'ACTIVE',    kycStatus: 'PENDING',  trustScore: 50, createdAt: '2025-02-20' },
  { id: '3', firstName: 'Jean',     lastName: 'Kouassi', email: 'j.kouassi@mail.com',  phone: '0777123456', roles: ['CLIENT'],      status: 'SUSPENDED', kycStatus: 'REJECTED', trustScore: 20, createdAt: '2025-03-10' },
  { id: '4', firstName: 'Fatou',    lastName: 'Diallo',  email: 'f.diallo@mail.com',   phone: '0505678901', roles: ['NOTARY'],      status: 'ACTIVE',    kycStatus: 'VERIFIED', trustScore: 95, createdAt: '2025-01-05' },
  { id: '5', firstName: 'Admin',    lastName: 'Sankofa', email: 'admin@sankofa.local', phone: '',           roles: ['SUPER_ADMIN'], status: 'ACTIVE',    kycStatus: 'VERIFIED', trustScore: 100, createdAt: '2024-12-01' },
];

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'ACTIVE')    return 'Actif';
  if (status === 'SUSPENDED') return 'Suspendu';
  if (status === 'INACTIVE')  return 'Inactif';
  if (status === 'BANNED')    return 'Banni';
  return status;
}

function statusClass(status: string) {
  if (status === 'ACTIVE')    return 'bg-emerald-50 text-emerald-700';
  if (status === 'SUSPENDED') return 'bg-amber-50 text-amber-700';
  if (status === 'BANNED')    return 'bg-red-50 text-red-700';
  return 'bg-slate-100 text-slate-500';
}

function kycLabel(status: string) {
  if (status === 'VERIFIED') return 'Vérifié';
  if (status === 'PENDING')  return 'En attente';
  if (status === 'REJECTED') return 'Rejeté';
  if (status === 'NONE')     return 'Non soumis';
  return status;
}

function kycClass(status: string) {
  if (status === 'VERIFIED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'PENDING')  return 'bg-amber-50 text-amber-700';
  if (status === 'REJECTED') return 'bg-red-50 text-red-700';
  return 'bg-slate-100 text-slate-500';
}

function kycIcon(status: string) {
  if (status === 'VERIFIED') return <CheckCircle2 size={12} className="text-emerald-600"/>;
  if (status === 'PENDING')  return <Clock        size={12} className="text-amber-500"/>;
  if (status === 'REJECTED') return <XCircle      size={12} className="text-red-500"/>;
  return null;
}

function roleLabel(role: string) {
  if (role === 'SUPER_ADMIN') return 'Super Admin';
  if (role === 'ADMIN')       return 'Admin';
  if (role === 'NOTARY')      return 'Notaire';
  if (role === 'PROMOTER')    return 'Promoteur';
  return 'Client';
}

function roleClass(role: string) {
  if (role === 'SUPER_ADMIN') return 'bg-red-50 text-sankofa-red';
  if (role === 'ADMIN')       return 'bg-purple-50 text-purple-700';
  if (role === 'NOTARY')      return 'bg-blue-50 text-sankofa-blue';
  if (role === 'PROMOTER')    return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-500';
}

function scoreColor(score: number) {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-red-600';
}

// ── Page principale ────────────────────────────────────────
export default function AdminUsersPage() {
  const [users, setUsers]           = useState<User[]>([]);
  const [loading, setLoading]       = useState(true);
  const [message, setMessage]       = useState('');
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterKyc, setFilterKyc]   = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected]     = useState<User | null>(null);

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/users');
      setUsers(data?.length ? data : fallbackUsers);
    } catch {
      setUsers(fallbackUsers);
    } finally {
      setLoading(false);
    }
  }

  async function suspend(user: User) {
    if (!confirm(`Suspendre le compte de ${user.firstName} ${user.lastName} ?`)) return;
    try {
      await api.patch(`/users/${user.id}/suspend`);
      notify(`Compte de ${user.firstName} suspendu.`);
      await load();
    } catch {
      notifyError('Impossible de suspendre ce compte.');
    }
  }

  async function activate(user: User) {
    if (!confirm(`Réactiver le compte de ${user.firstName} ${user.lastName} ?`)) return;
    try {
      await api.patch(`/users/${user.id}/activate`);
      notify(`Compte de ${user.firstName} réactivé.`);
      await load();
    } catch {
      notifyError('Impossible de réactiver ce compte.');
    }
  }

  useEffect(() => { load(); }, []);

  // ── Filtres ──
  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.firstName?.toLowerCase().includes(search.toLowerCase()) ||
      u.lastName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search);
    const matchRole   = filterRole   === 'ALL' || u.roles?.includes(filterRole);
    const matchKyc    = filterKyc    === 'ALL' || u.kycStatus === filterKyc;
    const matchStatus = filterStatus === 'ALL' || u.status === filterStatus;
    return matchSearch && matchRole && matchKyc && matchStatus;
  });

  // ── Stats ──
  const activeCount   = users.filter(u => u.status === 'ACTIVE').length;
  const pendingKyc    = users.filter(u => u.kycStatus === 'PENDING').length;
  const verifiedKyc   = users.filter(u => u.kycStatus === 'VERIFIED').length;
  const suspendedCount = users.filter(u => u.status === 'SUSPENDED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Utilisateurs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les comptes clients, notaires et administrateurs.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition">
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Stats ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total utilisateurs', value: `${users.length}`,    icon: Users,     color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Comptes actifs',     value: `${activeCount}`,     icon: CheckCircle2,color:'bg-emerald-50 text-emerald-600'},
          { label: 'KYC en attente',     value: `${pendingKyc}`,      icon: Clock,     color: 'bg-amber-50 text-amber-600'     },
          { label: 'KYC vérifiés',       value: `${verifiedKyc}`,     icon: UserCheck, color: 'bg-purple-50 text-purple-600'   },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-black text-sankofa-navy">{stat.value}</p>
                </div>
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                  <Icon size={22}/>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">

        {/* ── Liste utilisateurs ── */}
        <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Nom, email, téléphone..."
                className="w-44 text-sm outline-none"
              />
            </div>
            <select
              value={filterRole}
              onChange={e => setFilterRole(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
            >
              <option value="ALL">Tous les rôles</option>
              <option value="CLIENT">Clients</option>
              <option value="NOTARY">Notaires</option>
              <option value="ADMIN">Admins</option>
              <option value="SUPER_ADMIN">Super Admins</option>
              <option value="PROMOTER">Promoteurs</option>
            </select>
            <select
              value={filterKyc}
              onChange={e => setFilterKyc(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
            >
              <option value="ALL">Tous KYC</option>
              <option value="VERIFIED">KYC Vérifié</option>
              <option value="PENDING">KYC En attente</option>
              <option value="REJECTED">KYC Rejeté</option>
            </select>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
            >
              <option value="ALL">Tous statuts</option>
              <option value="ACTIVE">Actif</option>
              <option value="SUSPENDED">Suspendu</option>
              <option value="INACTIVE">Inactif</option>
            </select>
          </div>

          <p className="text-sm font-bold text-slate-500">
            {filtered.length} utilisateur{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </p>

          {/* Tableau */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {loading ? (
              <p className="p-8 text-center font-bold text-slate-400">Chargement...</p>
            ) : filtered.length === 0 ? (
              <p className="p-8 text-center font-bold text-slate-400">Aucun utilisateur trouvé.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                      <th className="px-5 py-3">Utilisateur</th>
                      <th className="px-5 py-3">Rôle</th>
                      <th className="px-5 py-3">KYC</th>
                      <th className="px-5 py-3">Score</th>
                      <th className="px-5 py-3">Statut</th>
                      <th className="px-5 py-3">Inscription</th>
                      <th className="px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(user => (
                      <tr
                        key={user.id}
                        className={`border-b border-slate-50 transition hover:bg-slate-50 cursor-pointer ${
                          selected?.id === user.id ? 'bg-blue-50/40' : ''
                        }`}
                        onClick={() => setSelected(user)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sankofa-blue/10 text-sm font-black text-sankofa-blue">
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <div>
                              <p className="font-black text-sankofa-navy">
                                {user.firstName} {user.lastName}
                              </p>
                              <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {user.roles?.map(role => (
                              <span key={role} className={`rounded-full px-2 py-0.5 text-xs font-black ${roleClass(role)}`}>
                                {roleLabel(role)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`flex w-max items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black ${kycClass(user.kycStatus)}`}>
                            {kycIcon(user.kycStatus)}
                            {kycLabel(user.kycStatus)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-lg font-black ${scoreColor(user.trustScore)}`}>
                            {user.trustScore}
                          </span>
                          <span className="text-xs text-slate-400">/100</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClass(user.status)}`}>
                            {statusLabel(user.status)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString('fr-FR')
                            : '—'}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => setSelected(user)}
                              className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-black text-slate-600 hover:bg-slate-50 transition"
                            >
                              <Eye size={12}/> Voir
                            </button>
                            {user.status === 'ACTIVE' && !user.roles?.includes('SUPER_ADMIN') && (
                              <button
                                onClick={() => suspend(user)}
                                className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-black text-white hover:bg-amber-600 transition"
                              >
                                <XCircle size={12}/> Suspendre
                              </button>
                            )}
                            {user.status === 'SUSPENDED' && (
                              <button
                                onClick={() => activate(user)}
                                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white hover:bg-emerald-700 transition"
                              >
                                <CheckCircle2 size={12}/> Réactiver
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── Panneau détail utilisateur ── */}
        <div className="h-max rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {!selected ? (
            <div className="py-8 text-center">
              <Users size={32} className="mx-auto text-slate-300 mb-3"/>
              <p className="font-bold text-slate-400">Sélectionnez un utilisateur</p>
              <p className="mt-1 text-xs text-slate-400">pour voir ses détails</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Avatar + nom */}
              <div className="text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sankofa-blue text-2xl font-black text-white">
                  {selected.firstName?.[0]}{selected.lastName?.[0]}
                </div>
                <h3 className="mt-3 text-xl font-black text-sankofa-navy">
                  {selected.firstName} {selected.lastName}
                </h3>
                <p className="text-sm text-slate-500">{selected.email}</p>
                {selected.phone && (
                  <p className="text-sm text-slate-500">{selected.phone}</p>
                )}
              </div>

              {/* Badges rôles */}
              <div className="flex flex-wrap justify-center gap-2">
                {selected.roles?.map(role => (
                  <span key={role} className={`rounded-full px-3 py-1 text-xs font-black ${roleClass(role)}`}>
                    {roleLabel(role)}
                  </span>
                ))}
              </div>

              {/* Infos */}
              <div className="space-y-2">
                {[
                  { label: 'Statut compte', value: statusLabel(selected.status), cls: statusClass(selected.status) },
                  { label: 'Statut KYC',    value: kycLabel(selected.kycStatus), cls: kycClass(selected.kycStatus) },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm font-bold text-slate-500">{item.label}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${item.cls}`}>
                      {item.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-bold text-slate-500">Score de confiance</span>
                  <span className={`text-xl font-black ${scoreColor(selected.trustScore)}`}>
                    {selected.trustScore}/100
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      selected.trustScore >= 80 ? 'bg-emerald-500' :
                      selected.trustScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${selected.trustScore}%` }}
                  />
                </div>
                {selected.createdAt && (
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm font-bold text-slate-500">Inscrit le</span>
                    <span className="text-sm font-black text-sankofa-navy">
                      {new Date(selected.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions rapides */}
              <div className="space-y-2 pt-2">
                {selected.status === 'ACTIVE' && !selected.roles?.includes('SUPER_ADMIN') && (
                  <button
                    onClick={() => suspend(selected)}
                    className="w-full rounded-xl bg-amber-500 py-3 text-sm font-black text-white hover:bg-amber-600 transition"
                  >
                    <XCircle size={14} className="mr-1.5 inline"/> Suspendre le compte
                  </button>
                )}
                {selected.status === 'SUSPENDED' && (
                  <button
                    onClick={() => activate(selected)}
                    className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-black text-white hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 size={14} className="mr-1.5 inline"/> Réactiver le compte
                  </button>
                )}
                <button
                  onClick={() => setSelected(null)}
                  className="w-full rounded-xl border border-slate-200 py-3 text-sm font-black text-slate-600 hover:bg-slate-50 transition"
                >
                  Fermer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}