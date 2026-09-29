'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Search, RefreshCw, Clock, User,
  Shield, FileText, CreditCard, AlertCircle,
  CheckCircle2, Filter
} from 'lucide-react';
import { latestAudit, type AuditLog } from '@/features/legal/services/legalService';

// ── Utilitaires ────────────────────────────────────────────
function actionLabel(action: string) {
  const labels: Record<string, string> = {
    LOGIN:                   'Connexion',
    LOGOUT:                  'Déconnexion',
    REGISTER:                'Inscription',
    KYC_UPLOAD:              'Upload KYC',
    KYC_VALIDATED:           'KYC validé',
    KYC_REJECTED:            'KYC rejeté',
    PAYMENT_CREATED:         'Paiement créé',
    PAYMENT_VALIDATED:       'Paiement validé',
    PAYMENT_REJECTED:        'Paiement rejeté',
    PURCHASE_CREATED:        'Dossier créé',
    PROPERTY_CREATED:        'Bien créé',
    PROPERTY_UPDATED:        'Bien modifié',
    PROPERTY_PUBLISHED:      'Bien publié',
    PROPERTY_ARCHIVED:       'Bien archivé',
    CONTRACT_GENERATED:      'Contrat généré',
    CONTRACT_SIGNED:         'Contrat signé',
    NOTARY_ASSIGNED:         'Notaire affecté',
    USER_SUSPENDED:          'Utilisateur suspendu',
    USER_ACTIVATED:          'Utilisateur réactivé',
    ACCOUNT_ENTRY_CREATED:   'Écriture créée',
    ACCOUNT_ENTRY_VALIDATED: 'Écriture validée',
  };
  return labels[action] || action.replaceAll('_', ' ');
}

function actionIcon(action: string) {
  if (action.includes('LOGIN') || action.includes('REGISTER') || action.includes('USER'))
    return <User size={14} className="text-sankofa-blue"/>;
  if (action.includes('KYC'))
    return <FileText size={14} className="text-amber-500"/>;
  if (action.includes('PAYMENT'))
    return <CreditCard size={14} className="text-emerald-600"/>;
  if (action.includes('PROPERTY'))
    return <Shield size={14} className="text-purple-600"/>;
  if (action.includes('CONTRACT') || action.includes('NOTARY'))
    return <FileText size={14} className="text-sankofa-blue"/>;
  if (action.includes('SUSPENDED') || action.includes('REJECTED'))
    return <AlertCircle size={14} className="text-red-500"/>;
  if (action.includes('VALIDATED') || action.includes('SIGNED'))
    return <CheckCircle2 size={14} className="text-emerald-600"/>;
  return <Clock size={14} className="text-slate-400"/>;
}

function actionClass(action: string) {
  if (action.includes('SUSPENDED') || action.includes('REJECTED') || action.includes('ARCHIVED'))
    return 'bg-red-50 text-red-700';
  if (action.includes('VALIDATED') || action.includes('SIGNED') || action.includes('PUBLISHED'))
    return 'bg-emerald-50 text-emerald-700';
  if (action.includes('LOGIN') || action.includes('REGISTER'))
    return 'bg-blue-50 text-sankofa-blue';
  if (action.includes('PAYMENT'))
    return 'bg-purple-50 text-purple-700';
  return 'bg-slate-100 text-slate-500';
}

function formatDate(date: string) {
  if (!date) return '—';
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

const ACTION_CATEGORIES = [
  { key: 'ALL',      label: 'Toutes'        },
  { key: 'AUTH',     label: 'Authentification', actions: ['LOGIN', 'LOGOUT', 'REGISTER']                          },
  { key: 'KYC',      label: 'KYC',              actions: ['KYC_UPLOAD', 'KYC_VALIDATED', 'KYC_REJECTED']          },
  { key: 'PAYMENT',  label: 'Paiements',         actions: ['PAYMENT_CREATED', 'PAYMENT_VALIDATED', 'PAYMENT_REJECTED'] },
  { key: 'PROPERTY', label: 'Biens',             actions: ['PROPERTY_CREATED', 'PROPERTY_UPDATED', 'PROPERTY_PUBLISHED', 'PROPERTY_ARCHIVED'] },
  { key: 'CONTRACT', label: 'Contrats',          actions: ['CONTRACT_GENERATED', 'CONTRACT_SIGNED', 'NOTARY_ASSIGNED'] },
  { key: 'DANGER',   label: '⚠️ Alertes',        actions: ['USER_SUSPENDED', 'PAYMENT_REJECTED', 'KYC_REJECTED']  },
];

const PAGE_SIZE = 25;

// ── Page principale ────────────────────────────────────────
export default function AdminAuditPage() {
  const [logs, setLogs]           = useState<AuditLog[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('ALL');
  const [dateFrom, setDateFrom]   = useState('');
  const [dateTo, setDateTo]       = useState('');
  const [page, setPage]           = useState(1);

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await latestAudit();
      setLogs(data || []);
    } catch {
      notifyError('Impossible de charger les logs d\'audit.');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Filtres ──
  const filtered = logs.filter(log => {
    const matchSearch = !search ||
      log.action?.toLowerCase().includes(search.toLowerCase()) ||
      log.actorType?.toLowerCase().includes(search.toLowerCase()) ||
      log.actorId?.toLowerCase().includes(search.toLowerCase()) ||
      log.entityType?.toLowerCase().includes(search.toLowerCase()) ||
      log.entityId?.toLowerCase().includes(search.toLowerCase()) ||
      log.details?.toLowerCase().includes(search.toLowerCase()) ||
      log.status?.toLowerCase().includes(search.toLowerCase());

    const matchCategory = category === 'ALL' ||
      ACTION_CATEGORIES.find(c => c.key === category)?.actions?.some(a =>
        log.action?.includes(a)
      );

    const matchDateFrom = !dateFrom || new Date(log.createdAt) >= new Date(dateFrom);
    const matchDateTo   = !dateTo   || new Date(log.createdAt) <= new Date(dateTo + 'T23:59:59');

    return matchSearch && matchCategory && matchDateFrom && matchDateTo;
  });

  // ── Pagination ──
  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ── Stats ──
  const todayLogs    = logs.filter(l => new Date(l.createdAt).toDateString() === new Date().toDateString()).length;
  const dangerLogs   = logs.filter(l => ['USER_SUSPENDED', 'PAYMENT_REJECTED', 'KYC_REJECTED'].includes(l.action)).length;
  const uniqueActors = new Set(logs.map(l => l.actorId).filter(Boolean)).size;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Journal d'audit</h1>
          <p className="mt-1 text-sm text-slate-500">
            Historique complet de toutes les actions effectuées sur la plateforme.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition">
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Stats ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total actions',      value: `${logs.length}`,     icon: Clock,        color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Actions aujourd\'hui',value: `${todayLogs}`,      icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Acteurs distincts',  value: `${uniqueActors}`,    icon: User,         color: 'bg-purple-50 text-purple-600'   },
          { label: 'Alertes',             value: `${dangerLogs}`,     icon: AlertCircle,  color: dangerLogs > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400' },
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

      {/* ── Filtres ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-sm font-black text-slate-500">
          <Filter size={15}/> Filtres
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Recherche */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 flex-1 min-w-[200px]">
            <Search size={16} className="text-slate-400 shrink-0"/>
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Action, utilisateur, IP..."
              className="w-full text-sm outline-none"/>
          </div>
          {/* Date début */}
          <input type="date" value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(1); }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"/>
          {/* Date fin */}
          <input type="date" value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(1); }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"/>
          {/* Reset */}
          {(search || dateFrom || dateTo || category !== 'ALL') && (
            <button onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); setCategory('ALL'); setPage(1); }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-black text-slate-400 hover:bg-slate-50 transition">
              Réinitialiser
            </button>
          )}
        </div>

        {/* Catégories */}
        <div className="flex flex-wrap gap-2">
          {ACTION_CATEGORIES.map(cat => (
            <button key={cat.key}
              onClick={() => { setCategory(cat.key); setPage(1); }}
              className={`rounded-xl px-3 py-1.5 text-xs font-black transition ${
                category === cat.key
                  ? 'bg-sankofa-blue text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm font-bold text-slate-500">
        {filtered.length} action{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}
        {filtered.length !== logs.length && ` (sur ${logs.length} au total)`}
      </p>

      {/* ── Tableau ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-8 text-center font-bold text-slate-400">Chargement des logs...</p>
        ) : paginated.length === 0 ? (
          <p className="p-8 text-center font-bold text-slate-400">
            Aucune action ne correspond aux filtres.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Acteur</th>
                  <th className="px-5 py-3">Détails</th>
                  <th className="px-5 py-3">Entité</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(log => (
                  <tr key={log.id}
                    className="border-b border-slate-50 hover:bg-slate-50 transition">
                    <td className="px-5 py-3">
                      <span className={`flex w-max items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${actionClass(log.action)}`}>
                        {actionIcon(log.action)}
                        {actionLabel(log.action)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-black text-sankofa-navy text-xs">
                        {log.actorType || 'Système'}
                      </p>
                      <p className="text-xs text-slate-400">{log.actorId || '—'}</p>
                    </td>
                    <td className="px-5 py-3 max-w-[200px]">
                      <p className="text-xs text-slate-500 truncate" title={log.details ?? undefined}>
                        {log.details || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-400 font-mono">
                      {log.entityType}{log.entityId ? ` · ${log.entityId}` : ''}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} sur {totalPages} · {filtered.length} résultats
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-black disabled:opacity-40 hover:bg-slate-50 transition">
              ← Précédent
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return (
                <button key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`rounded-xl px-3 py-2 text-sm font-black transition ${
                    page === pageNum
                      ? 'bg-sankofa-blue text-white'
                      : 'border border-slate-200 hover:bg-slate-50'
                  }`}>
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-black disabled:opacity-40 hover:bg-slate-50 transition">
              Suivant →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}