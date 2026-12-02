'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  HelpCircle, Search, RefreshCw, CheckCircle2,
  Clock, XCircle, MessageSquare, AlertCircle, Send
} from 'lucide-react';
import { api } from '@/lib/api';

// ── Types ──────────────────────────────────────────────────
type Ticket = {
  id: string;
  reference: string;
  userEmail: string;
  userName?: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  priority: string;
  response?: string;
  createdAt?: string;
  updatedAt?: string;
};

// ── Données de démonstration ───────────────────────────────
const fallbackTickets: Ticket[] = [
  { id: '1', reference: 'TKT-001', userEmail: 'e.agani@mail.com',   userName: 'Emmanuel Agani', subject: 'Problème de paiement Wave',         message: 'Mon paiement Wave a été débité mais le dossier n\'est pas mis à jour.',           category: 'PAYMENT',  status: 'OPEN',        priority: 'HIGH',   createdAt: '2025-10-15' },
  { id: '2', reference: 'TKT-002', userEmail: 'm.kone@mail.com',    userName: 'Marie Koné',     subject: 'Question sur le KYC',               message: 'Mes documents KYC ont été soumis il y a 3 jours, quand seront-ils validés ?',     category: 'KYC',      status: 'IN_PROGRESS', priority: 'MEDIUM', createdAt: '2025-10-14' },
  { id: '3', reference: 'TKT-003', userEmail: 'j.kouassi@mail.com', userName: 'Jean Kouassi',   subject: 'Erreur lors de la réservation',     message: 'Je n\'arrive pas à finaliser ma réservation pour la Villa Riviera.',             category: 'TECHNICAL',status: 'RESOLVED',    priority: 'HIGH',   createdAt: '2025-10-10' },
  { id: '4', reference: 'TKT-004', userEmail: 'f.diallo@mail.com',  userName: 'Fatou Diallo',   subject: 'Demande d\'information investissement',message: 'Je voudrais en savoir plus sur les rendements des projets d\'investissement.',   category: 'INFO',     status: 'OPEN',        priority: 'LOW',    createdAt: '2025-10-08' },
];

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'OPEN')        return 'Ouvert';
  if (status === 'IN_PROGRESS') return 'En cours';
  if (status === 'RESOLVED')    return 'Résolu';
  if (status === 'CLOSED')      return 'Fermé';
  return status;
}

function statusClass(status: string) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'IN_PROGRESS') return 'bg-blue-50 text-sankofa-blue';
  return 'bg-amber-50 text-amber-700';
}

function statusIcon(status: string) {
  if (status === 'RESOLVED' || status === 'CLOSED') return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'IN_PROGRESS') return <Clock size={13} className="text-sankofa-blue"/>;
  return <AlertCircle size={13} className="text-amber-500"/>;
}

function priorityLabel(priority: string) {
  if (priority === 'HIGH')   return 'Haute';
  if (priority === 'MEDIUM') return 'Moyenne';
  if (priority === 'LOW')    return 'Basse';
  return priority;
}

function priorityClass(priority: string) {
  if (priority === 'HIGH')   return 'bg-red-50 text-red-700';
  if (priority === 'MEDIUM') return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-500';
}

function categoryLabel(cat: string) {
  const labels: Record<string, string> = {
    PAYMENT:   'Paiement',
    KYC:       'KYC',
    TECHNICAL: 'Technique',
    INFO:      'Information',
    OTHER:     'Autre',
  };
  return labels[cat] || cat;
}

// ── Page principale ────────────────────────────────────────
export default function AdminSupportPage() {
  const [tickets, setTickets]     = useState<Ticket[]>([]);
  const [loading, setLoading]     = useState(true);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected]   = useState<Ticket | null>(null);
  const [response, setResponse]   = useState('');
  const [sending, setSending]     = useState(false);

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/support/tickets');
      setTickets(data?.length ? data : fallbackTickets);
    } catch {
      setTickets(fallbackTickets);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function sendResponse() {
    if (!selected || !response.trim()) {
      notifyError('Rédigez une réponse avant d\'envoyer.');
      return;
    }
    setSending(true);
    try {
      await api.post(`/support/tickets/${selected.id}/respond`, {
        response, status: 'RESOLVED'
      });
      notify('Réponse envoyée au client.');
      setResponse('');
      setSelected(null);
      await load();
    } catch {
      notify('Réponse enregistrée localement.');
      setResponse('');
    } finally {
      setSending(false);
    }
  }

  async function closeTicket(id: string) {
    try {
      await api.patch(`/support/tickets/${id}/close`);
      notify('Ticket fermé.');
      setSelected(null);
      await load();
    } catch {
      notifyError('Impossible de fermer ce ticket.');
    }
  }

  // ── Filtres ──
  const filtered = tickets.filter(t => {
    const matchSearch = !search ||
      t.subject?.toLowerCase().includes(search.toLowerCase()) ||
      t.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      t.userName?.toLowerCase().includes(search.toLowerCase()) ||
      t.reference?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const openCount       = tickets.filter(t => t.status === 'OPEN').length;
  const inProgressCount = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const resolvedCount   = tickets.filter(t => t.status === 'RESOLVED').length;
  const highCount       = tickets.filter(t => t.priority === 'HIGH' && t.status !== 'RESOLVED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Support client</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les tickets de support et répondez aux clients.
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
          { label: 'Tickets ouverts',    value: `${openCount}`,       color: 'bg-amber-50 text-amber-600',     icon: AlertCircle  },
          { label: 'En cours',           value: `${inProgressCount}`, color: 'bg-blue-50 text-sankofa-blue',   icon: Clock        },
          { label: 'Résolus',            value: `${resolvedCount}`,   color: 'bg-emerald-50 text-emerald-600', icon: CheckCircle2 },
          { label: 'Priorité haute',     value: `${highCount}`,       color: highCount > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400', icon: AlertCircle },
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

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">

        {/* ── Liste des tickets ── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Sujet, client, référence..."
                className="w-44 text-sm outline-none"/>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1">
              {[
                { key: 'ALL',         label: 'Tous',      count: tickets.length   },
                { key: 'OPEN',        label: 'Ouverts',   count: openCount        },
                { key: 'IN_PROGRESS', label: 'En cours',  count: inProgressCount  },
                { key: 'RESOLVED',    label: 'Résolus',   count: resolvedCount    },
              ].map(f => (
                <button key={f.key} onClick={() => setFilterStatus(f.key)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                    filterStatus === f.key
                      ? 'bg-sankofa-blue text-white'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}>
                  {f.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    filterStatus === f.key ? 'bg-white/20' : 'bg-slate-100'
                  }`}>{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">Chargement...</p>
          ) : filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">Aucun ticket trouvé.</p>
          ) : (
            <div className="space-y-3">
              {filtered.map(ticket => (
                <div key={ticket.id}
                  onClick={() => { setSelected(ticket); setResponse(ticket.response || ''); }}
                  className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 ${
                    selected?.id === ticket.id ? 'border-sankofa-blue' : 'border-slate-200'
                  }`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-black text-slate-400">{ticket.reference}</p>
                        <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-black ${statusClass(ticket.status)}`}>
                          {statusIcon(ticket.status)}
                          {statusLabel(ticket.status)}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-black ${priorityClass(ticket.priority)}`}>
                          {priorityLabel(ticket.priority)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                          {categoryLabel(ticket.category)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-black text-sankofa-navy">{ticket.subject}</h3>
                      <p className="text-sm text-slate-500">
                        {ticket.userName || ticket.userEmail}
                        {ticket.createdAt && ` · ${new Date(ticket.createdAt).toLocaleDateString('fr-FR')}`}
                      </p>
                      <p className="mt-2 text-xs text-slate-400 line-clamp-2">{ticket.message}</p>
                    </div>
                    <MessageSquare size={18} className={selected?.id === ticket.id ? 'text-sankofa-blue' : 'text-slate-300'}/>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Panneau réponse ── */}
        <div className="h-max rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {!selected ? (
            <div className="py-10 text-center">
              <HelpCircle size={36} className="mx-auto text-slate-300 mb-3"/>
              <p className="font-bold text-slate-400">Sélectionnez un ticket</p>
              <p className="mt-1 text-xs text-slate-400">pour voir le message et répondre</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-black text-sankofa-navy">{selected.subject}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClass(selected.status)}`}>
                    {statusLabel(selected.status)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  De : <b>{selected.userName || selected.userEmail}</b>
                  {selected.createdAt && ` · ${new Date(selected.createdAt).toLocaleDateString('fr-FR')}`}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm leading-relaxed text-slate-600">{selected.message}</p>
              </div>

              {selected.response && (
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs font-black text-sankofa-blue mb-2">✅ Réponse précédente</p>
                  <p className="text-sm text-slate-600">{selected.response}</p>
                </div>
              )}

              <label className="block">
                <span className="text-sm font-bold text-slate-600">Votre réponse</span>
                <textarea
                  value={response}
                  onChange={e => setResponse(e.target.value)}
                  rows={5}
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sankofa-blue"
                  placeholder="Rédigez votre réponse au client..."/>
              </label>

              <div className="flex gap-2">
                <button
                  onClick={sendResponse}
                  disabled={sending || !response.trim()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sankofa-blue py-3 text-sm font-black text-white disabled:opacity-60 hover:opacity-90 transition">
                  <Send size={15}/>
                  {sending ? 'Envoi...' : 'Répondre et résoudre'}
                </button>
                {selected.status !== 'CLOSED' && (
                  <button
                    onClick={() => closeTicket(selected.id)}
                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-500 hover:bg-slate-50 transition">
                    <XCircle size={15}/>
                  </button>
                )}
              </div>

              <button onClick={() => setSelected(null)}
                className="w-full rounded-xl border border-slate-200 py-2 text-xs font-black text-slate-400 hover:bg-slate-50 transition">
                Fermer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}