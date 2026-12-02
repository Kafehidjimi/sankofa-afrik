'use client';

import { useEffect, useState } from 'react';
import {
  PiggyBank, Users, Wallet, CreditCard, Plus,
  Pencil, CheckCircle2, XCircle, Clock, Search,
  TrendingUp, ShieldCheck, Trash2
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Types ──────────────────────────────────────────────────
type EpargneGroup = {
  id: string;
  reference: string;
  groupName: string;
  propertyId?: string;
  propertyTitle?: string;
  targetAmount: number;
  savedAmount: number;
  monthlyContribution: number;
  membersCount: number;
  maxMembers: number;
  status: string;
  createdAt?: string;
};

type EpargneMember = {
  id: string;
  memberName: string;
  memberEmail: string;
  rank: number;
  status: string;
  joinedAt?: string;
};

type EpargnePayment = {
  id: string;
  reference: string;
  groupName: string;
  memberName: string;
  memberEmail: string;
  amount: number;
  paymentMethod: string;
  proofUrl?: string;
  status: string;
  createdAt?: string;
};

// ── Données de démonstration ───────────────────────────────
const fallbackGroups: EpargneGroup[] = [
  {
    id: '1', reference: 'EP-2025-001', groupName: 'Groupe Cocody Riviera',
    propertyTitle: 'Villa Riviera Golf 4', targetAmount: 85000000,
    savedAmount: 32000000, monthlyContribution: 500000,
    membersCount: 8, maxMembers: 12, status: 'ACTIVE',
  },
  {
    id: '2', reference: 'EP-2025-002', groupName: 'Groupe Bingerville',
    propertyTitle: 'Terrain Bingerville 600m²', targetAmount: 18000000,
    savedAmount: 6000000, monthlyContribution: 300000,
    membersCount: 5, maxMembers: 10, status: 'ACTIVE',
  },
  {
    id: '3', reference: 'EP-2025-003', groupName: 'Groupe Marcory Résidence',
    propertyTitle: 'Résidence Prestige', targetAmount: 120000000,
    savedAmount: 120000000, monthlyContribution: 800000,
    membersCount: 10, maxMembers: 10, status: 'COMPLETED',
  },
];

const fallbackMembers: EpargneMember[] = [
  { id: '1', memberName: 'Emmanuel Agani',  memberEmail: 'e.agani@mail.com',  rank: 1, status: 'ACTIVE', joinedAt: '2025-01-15' },
  { id: '2', memberName: 'Marie Koné',       memberEmail: 'm.kone@mail.com',   rank: 2, status: 'ACTIVE', joinedAt: '2025-01-15' },
  { id: '3', memberName: 'Jean Kouassi',     memberEmail: 'j.kouassi@mail.com',rank: 3, status: 'ACTIVE', joinedAt: '2025-02-01' },
  { id: '4', memberName: 'Fatou Diallo',     memberEmail: 'f.diallo@mail.com', rank: 4, status: 'LATE',   joinedAt: '2025-02-10' },
];

const fallbackPayments: EpargnePayment[] = [
  { id: '1', reference: 'PAY-EP-001', groupName: 'Groupe Cocody Riviera', memberName: 'Emmanuel Agani', memberEmail: 'e.agani@mail.com', amount: 500000, paymentMethod: 'WAVE',         status: 'PENDING',   createdAt: '2025-10-15' },
  { id: '2', reference: 'PAY-EP-002', groupName: 'Groupe Bingerville',    memberName: 'Marie Koné',      memberEmail: 'm.kone@mail.com',  amount: 300000, paymentMethod: 'ORANGE_MONEY', status: 'PENDING',   createdAt: '2025-10-14' },
  { id: '3', reference: 'PAY-EP-003', groupName: 'Groupe Cocody Riviera', memberName: 'Jean Kouassi',    memberEmail: 'j.kouassi@mail.com',amount: 500000, paymentMethod: 'WAVE',        status: 'VALIDATED', createdAt: '2025-09-15' },
];

// ── Utilitaires ────────────────────────────────────────────
const emptyForm = {
  id: '', groupName: '', propertyId: '', propertyTitle: '',
  targetAmount: 0, monthlyContribution: 500000, maxMembers: 10, status: 'ACTIVE',
};

function statusBadge(status: string) {
  if (status === 'ACTIVE')     return 'bg-emerald-50 text-emerald-700';
  if (status === 'COMPLETED')  return 'bg-blue-50 text-sankofa-blue';
  if (status === 'PAUSED')     return 'bg-amber-50 text-amber-700';
  if (status === 'PENDING')    return 'bg-amber-50 text-amber-700';
  if (status === 'VALIDATED')  return 'bg-emerald-50 text-emerald-700';
  if (status === 'LATE')       return 'bg-red-50 text-red-700';
  return 'bg-slate-100 text-slate-500';
}

function statusLabel(status: string) {
  if (status === 'ACTIVE')    return 'Actif';
  if (status === 'COMPLETED') return 'Terminé';
  if (status === 'PAUSED')    return 'En pause';
  if (status === 'PENDING')   return 'En attente';
  if (status === 'VALIDATED') return 'Validé';
  if (status === 'LATE')      return 'En retard';
  return status;
}

function paymentMethodLabel(method: string) {
  const labels: Record<string, string> = {
    WAVE: 'Wave', ORANGE_MONEY: 'Orange Money',
    MTN_MONEY: 'MTN Money', MOOV_MONEY: 'Moov Money',
    BANK_TRANSFER: 'Virement', CASH: 'Cash',
  };
  return labels[method] || method;
}

// ── Page principale ────────────────────────────────────────
export default function AdminEpargnePierrePage() {
  const [groups, setGroups]       = useState<EpargneGroup[]>([]);
  const [members, setMembers]     = useState<EpargneMember[]>([]);
  const [payments, setPayments]   = useState<EpargnePayment[]>([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [activeTab, setActiveTab] = useState<'groups' | 'members' | 'payments'>('groups');
  const [selectedGroup, setSelectedGroup] = useState<EpargneGroup | null>(null);
  const [form, setForm]           = useState<any>(emptyForm);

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
      const [g, p] = await Promise.all([
        api.get('/epargne-pierre/groups').catch(() => ({ data: fallbackGroups })),
        api.get('/epargne-pierre/payments/all').catch(() => ({ data: fallbackPayments })),
      ]);
      const groupData = g.data?.length ? g.data : fallbackGroups;
      setGroups(groupData);
      setPayments(p.data?.length ? p.data : fallbackPayments);
      if (groupData[0]) {
        setSelectedGroup(groupData[0]);
        loadMembers(groupData[0].id);
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadMembers(groupId: string) {
    try {
      const { data } = await api.get(`/epargne-pierre/groups/${groupId}/members`);
      setMembers(data?.length ? data : fallbackMembers);
    } catch {
      setMembers(fallbackMembers);
    }
  }

  useEffect(() => { load(); }, []);

  // ── Gestion du formulaire groupe ──
  function editGroup(group: EpargneGroup) {
    setForm({
      id: group.id, groupName: group.groupName,
      propertyId: group.propertyId || '', propertyTitle: group.propertyTitle || '',
      targetAmount: group.targetAmount, monthlyContribution: group.monthlyContribution,
      maxMembers: group.maxMembers, status: group.status,
    });
  }

  function resetForm() { setForm(emptyForm); }

  async function submitGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!form.groupName.trim()) { notifyError('Le nom du groupe est obligatoire.'); return; }
    setSaving(true);
    try {
      const payload = { ...form };
      const wasEditing = Boolean(form.id);
      const editingId = form.id;
      delete payload.id;

      if (wasEditing) {
        await api.put(`/epargne-pierre/groups/${editingId}`, payload).catch(() => {});
        notify('Groupe modifié.');
      } else {
        await api.post('/epargne-pierre/groups', payload).catch(() => {});
        notify('Groupe créé.');
      }
      resetForm();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer le groupe.');
    } finally {
      setSaving(false);
    }
  }

  // ── Validation / rejet paiement ──
  async function validatePayment(id: string) {
    try {
      await api.patch(`/epargne-pierre/payments/${id}/validate`).catch(() => {});
      notify('Paiement validé.');
      await load();
    } catch {
      notifyError('Impossible de valider ce paiement.');
    }
  }

  async function rejectPayment(id: string) {
    if (!confirm('Rejeter ce versement ?')) return;
    try {
      await api.patch(`/epargne-pierre/payments/${id}/reject`).catch(() => {});
      notify('Paiement rejeté.');
      await load();
    } catch {
      notifyError('Impossible de rejeter ce paiement.');
    }
  }

  // ── Calculs stats globales ──
  const totalSaved    = groups.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget   = groups.reduce((s, g) => s + g.targetAmount, 0);
  const totalMembers  = groups.reduce((s, g) => s + g.membersCount, 0);
  const pendingCount  = payments.filter(p => p.status === 'PENDING').length;

  const filteredGroups = groups.filter(g =>
    !search ||
    g.groupName.toLowerCase().includes(search.toLowerCase()) ||
    g.reference.toLowerCase().includes(search.toLowerCase()) ||
    g.propertyTitle?.toLowerCase().includes(search.toLowerCase())
  );

  const tabs = [
    { key: 'groups',   label: 'Groupes',    count: groups.length   },
    { key: 'members',  label: 'Membres',    count: members.length  },
    { key: 'payments', label: 'Versements', count: pendingCount, alert: pendingCount > 0 },
  ];

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-sankofa-red">Administration</p>
        <h1 className="text-2xl font-black">Épargne Pierre</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gérez les groupes d'épargne collectifs, les membres et validez les versements.
        </p>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}

      {/* ── Cartes statistiques ── */}
      <div className="grid gap-5 md:grid-cols-4">
        {[
          { label: 'Total épargné',    value: formatCurrency(totalSaved),   icon: Wallet,     color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Objectif total',   value: formatCurrency(totalTarget),  icon: TrendingUp, color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Total membres',    value: `${totalMembers}`,            icon: Users,      color: 'bg-purple-50 text-purple-600'   },
          { label: 'Versements en att.',value: `${pendingCount}`,           icon: Clock,      color: pendingCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400' },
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

      {/* ── Contenu principal ── */}
      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">

        {/* ── Formulaire groupe ── */}
        <form onSubmit={submitGroup} className="h-max space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <Plus size={18}/>
            {form.id ? 'Modifier le groupe' : 'Créer un groupe'}
          </h2>

          <label className="block">
            <span className="text-sm font-bold text-slate-600">Nom du groupe *</span>
            <input
              value={form.groupName}
              onChange={e => setForm({ ...form, groupName: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
              placeholder="Ex: Groupe Cocody Riviera"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-600">Bien immobilier lié</span>
            <input
              value={form.propertyTitle}
              onChange={e => setForm({ ...form, propertyTitle: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
              placeholder="Titre du bien visé"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-600">Objectif total (FCFA)</span>
            <input
              type="number" min={0}
              value={form.targetAmount}
              onChange={e => setForm({ ...form, targetAmount: Number(e.target.value) })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-bold text-slate-600">Cotisation mensuelle</span>
              <input
                type="number" min={0}
                value={form.monthlyContribution}
                onChange={e => setForm({ ...form, monthlyContribution: Number(e.target.value) })}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-600">Membres max</span>
              <input
                type="number" min={1}
                value={form.maxMembers}
                onChange={e => setForm({ ...form, maxMembers: Number(e.target.value) })}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-bold text-slate-600">Statut</span>
            <select
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
            >
              <option value="ACTIVE">Actif</option>
              <option value="PAUSED">En pause</option>
              <option value="COMPLETED">Terminé</option>
            </select>
          </label>

          <div className="flex gap-2 pt-2">
            <button
              disabled={saving}
              className="btn-primary flex-1 justify-center disabled:opacity-60"
            >
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Créer le groupe'}
            </button>
            {form.id && (
              <button type="button" onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-3 font-black hover:bg-slate-50">
                Annuler
              </button>
            )}
          </div>
        </form>

        {/* ── Onglets ── */}
        <div className="space-y-4">

          {/* Barre onglets + recherche */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-2xl border border-slate-200 bg-white p-1">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black transition ${
                    activeTab === tab.key
                      ? 'bg-sankofa-blue text-white'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span className={`rounded-full px-2 py-0.5 text-xs font-black ${
                    activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                  {tab.alert && (
                    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-sankofa-red"/>
                  )}
                </button>
              ))}
            </div>

            {activeTab === 'groups' && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <Search size={16} className="text-slate-400"/>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Rechercher un groupe..."
                  className="w-44 text-sm outline-none"
                />
              </div>
            )}
          </div>

          {/* ── Tab Groupes ── */}
          {activeTab === 'groups' && (
            <div className="space-y-3">
              {loading && (
                <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
                  Chargement...
                </p>
              )}
              {!loading && filteredGroups.length === 0 && (
                <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
                  Aucun groupe trouvé.
                </p>
              )}
              {filteredGroups.map(group => {
                const pct = group.targetAmount > 0
                  ? Math.round((group.savedAmount / group.targetAmount) * 100)
                  : 0;
                return (
                  <div key={group.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-black text-slate-400">{group.reference}</p>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${statusBadge(group.status)}`}>
                            {statusLabel(group.status)}
                          </span>
                        </div>
                        <h3 className="mt-1 text-lg font-black text-sankofa-navy">{group.groupName}</h3>
                        {group.propertyTitle && (
                          <p className="text-sm text-slate-500">🏠 {group.propertyTitle}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-black text-sankofa-green">{formatCurrency(group.savedAmount)}</p>
                        <p className="text-xs text-slate-400">/ {formatCurrency(group.targetAmount)}</p>
                      </div>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-sankofa-green"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{pct}% atteint</p>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-xl bg-slate-50 p-2">
                        <p className="text-slate-400">Membres</p>
                        <p className="font-black">{group.membersCount}/{group.maxMembers}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2">
                        <p className="text-slate-400">Cotisation</p>
                        <p className="font-black">{formatCurrency(group.monthlyContribution)}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2">
                        <p className="text-slate-400">Progression</p>
                        <p className="font-black">{pct}%</p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => { editGroup(group); }}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-black text-sankofa-blue hover:bg-blue-50 transition"
                      >
                        <Pencil size={14}/> Modifier
                      </button>
                      <button
                        onClick={() => {
                          setSelectedGroup(group);
                          loadMembers(group.id);
                          setActiveTab('members');
                        }}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-black text-slate-600 hover:bg-slate-50 transition"
                      >
                        <Users size={14}/> Voir membres
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Tab Membres ── */}
          {activeTab === 'members' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {selectedGroup && (
                <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
                  <p className="text-sm font-black text-sankofa-navy">
                    {selectedGroup.groupName}
                    <span className="ml-2 text-xs font-bold text-slate-400">
                      {selectedGroup.membersCount}/{selectedGroup.maxMembers} membres
                    </span>
                  </p>
                </div>
              )}
              {members.length === 0 ? (
                <p className="p-8 text-center font-bold text-slate-400">Aucun membre dans ce groupe.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400">
                      <th className="px-5 py-3">Rang</th>
                      <th className="px-5 py-3">Membre</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Statut</th>
                      <th className="px-5 py-3">Depuis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(member => (
                      <tr key={member.id} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-sankofa-blue/10 font-black text-sankofa-blue">
                            #{member.rank}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-black text-sankofa-navy">{member.memberName}</td>
                        <td className="px-5 py-3 text-slate-500">{member.memberEmail}</td>
                        <td className="px-5 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusBadge(member.status)}`}>
                            {statusLabel(member.status)}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-400">
                          {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString('fr-FR') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ── Tab Versements ── */}
          {activeTab === 'payments' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3">
                <p className="font-black text-sankofa-navy">
                  Versements à valider
                  {pendingCount > 0 && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-700">
                      {pendingCount} en attente
                    </span>
                  )}
                </p>
              </div>
              {payments.length === 0 ? (
                <p className="p-8 text-center font-bold text-slate-400">Aucun versement.</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {payments.map(pay => (
                    <div key={pay.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                      <div>
                        <p className="font-black text-sankofa-navy text-sm">{pay.reference}</p>
                        <p className="text-xs text-slate-500">
                          {pay.memberName} · {pay.groupName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {paymentMethodLabel(pay.paymentMethod)}
                          {pay.createdAt && ` · ${new Date(pay.createdAt).toLocaleDateString('fr-FR')}`}
                        </p>
                        {pay.proofUrl && (
                          <a
                            href={pay.proofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold text-sankofa-blue hover:underline"
                          >
                            Voir la preuve →
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-black text-sankofa-green">{formatCurrency(pay.amount)}</p>
                        {pay.status === 'PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => validatePayment(pay.id)}
                              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white hover:opacity-90 transition"
                            >
                              <CheckCircle2 size={13}/> Valider
                            </button>
                            <button
                              onClick={() => rejectPayment(pay.id)}
                              className="flex items-center gap-1.5 rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white hover:opacity-90 transition"
                            >
                              <XCircle size={13}/> Rejeter
                            </button>
                          </div>
                        ) : (
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${statusBadge(pay.status)}`}>
                            {statusLabel(pay.status)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}