'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3, Search, RefreshCw, Plus,
  CheckCircle2, XCircle, Clock,
  Wallet, TrendingUp, TrendingDown, BookOpen
} from 'lucide-react';
import {
  getAccountingDashboard, getAccountingAccounts, createAccountingAccount, updateAccountingAccount, archiveAccountingAccount,
  getAccountingEntries, createAccountingEntry, updateAccountingEntry,
  validateAccountingEntry, rejectAccountingEntry,
  type AccountingAccount, type AccountingAccountPayload, type AccountingEntry,
  type AccountingEntryPayload, type AccountingDashboard,
} from '@/features/accounting/services/accountingService';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Utilitaires ────────────────────────────────────────────
function entryTypeLabel(type: string) {
  if (type === 'INCOME' || type === 'REVENUE') return 'Entrée';
  if (type === 'OUTCOME' || type === 'EXPENSE') return 'Sortie';
  return type;
}

function entryTypeClass(type: string) {
  if (type === 'OUTCOME' || type === 'EXPENSE') return 'bg-red-50 text-red-700';
  if (type === 'INCOME' || type === 'REVENUE') return 'bg-emerald-50 text-emerald-700';
  return 'bg-slate-100 text-slate-500';
}

function entryStatusLabel(status: string) {
  if (status === 'PENDING')   return 'En attente';
  if (status === 'VALIDATED') return 'Validée';
  if (status === 'REJECTED')  return 'Rejetée';
  if (status === 'ARCHIVED')  return 'Archivée';
  return status;
}

function entryStatusClass(status: string) {
  if (status === 'VALIDATED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED')  return 'bg-red-50 text-red-700';
  if (status === 'ARCHIVED')  return 'bg-slate-100 text-slate-500';
  return 'bg-amber-50 text-amber-700';
}

function accountTypeLabel(type: string) {
  if (type === 'OPERATING')   return 'Opérationnel';
  if (type === 'ESCROW')      return 'Séquestre';
  if (type === 'PROJECT')     return 'Projet';
  if (type === 'COPROPRIETE') return 'Copropriété';
  if (type === 'TONTINE')     return 'Épargne Pierre';
  return type;
}

// ── Forms vides ────────────────────────────────────────────
const emptyAccountForm = {
  id: '', reference: '', name: '', accountType: 'OPERATING',
  module: '', openingBalance: 0, currentBalance: 0,
};

const emptyEntryForm = {
  id: '', accountId: '', entryType: 'INCOME', module: 'GENERAL',
  sourceReference: '', label: '', clientName: '', beneficiaryName: '',
  amount: 0, reference: '', paymentMethod: '',
};

// ── Page principale ────────────────────────────────────────
export default function AdminAccountingPage() {
  const [dashboard, setDashboard]     = useState<AccountingDashboard | null>(null);
  const [accounts, setAccounts]       = useState<AccountingAccount[]>([]);
  const [entries, setEntries]         = useState<AccountingEntry[]>([]);
  const [loading, setLoading]         = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingEntry, setSavingEntry]     = useState(false);
  const [actionSaving, setActionSaving]   = useState<string | null>(null);
  const [message, setMessage]         = useState('');
  const [error, setError]             = useState('');
  const [activeTab, setActiveTab]     = useState<'dashboard' | 'accounts' | 'entries'>('dashboard');
  const [entryFilter, setEntryFilter] = useState('ALL');
  const [search, setSearch]           = useState('');
  const [accountForm, setAccountForm] = useState<any>(emptyAccountForm);
  const [entryForm, setEntryForm]     = useState<any>(emptyEntryForm);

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
      const [dash, acc, ent] = await Promise.all([
        getAccountingDashboard().catch(() => null),
        getAccountingAccounts().catch(() => []),
        getAccountingEntries().catch(() => []),
      ]);
      setDashboard(dash);
      setAccounts(acc || []);
      setEntries(ent || []);
    } catch {
      notifyError('Impossible de charger les données comptables.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Comptes ──
  function resetAccount() { setAccountForm(emptyAccountForm); }
  function editAccount(a: AccountingAccount) {
    setAccountForm({
      id: a.id, reference: a.reference || '', name: a.name || '',
      accountType: a.accountType || 'OPERATING', module: a.module || '',
      openingBalance: Number(a.openingBalance || 0),
      currentBalance: Number(a.currentBalance || 0),
    });
    setActiveTab('accounts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!accountForm.name.trim()) { notifyError('Le nom du compte est obligatoire.'); return; }
    setSavingAccount(true);
    try {
      const wasEditing = Boolean(accountForm.id);
      const editingId  = accountForm.id;
      const payload: AccountingAccountPayload = {
        reference: accountForm.reference || undefined,
        name: accountForm.name.trim(),
        accountType: accountForm.accountType,
        module: accountForm.module || undefined,
        openingBalance: Number(accountForm.openingBalance || 0),
        currentBalance: Number(accountForm.currentBalance || 0),
      };

      if (wasEditing) {
        await updateAccountingAccount(editingId, payload);
        notify('Compte modifié.');
      } else {
        await createAccountingAccount(payload);
        notify('Compte créé.');
      }
      resetAccount();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer le compte.');
    } finally {
      setSavingAccount(false);
    }
  }

  async function handleArchiveAccount(id: string) {
    if (!confirm('Archiver ce compte ?')) return;
    try {
      await archiveAccountingAccount(id);
      notify('Compte archivé.');
      await load();
    } catch {
      notifyError('Impossible d\'archiver ce compte.');
    }
  }

  // ── Écritures ──
  function resetEntry() { setEntryForm(emptyEntryForm); }
  function editEntry(e: AccountingEntry) {
    setEntryForm({
      id: e.id,
      accountId: (['INCOME', 'REVENUE'].includes(e.entryType) ? e.creditAccount : e.debitAccount)
        ? accounts.find(account => account.name === (['INCOME', 'REVENUE'].includes(e.entryType) ? e.creditAccount : e.debitAccount))?.id || ''
        : '',
      entryType: e.entryType, module: e.module || 'GENERAL',
      sourceReference: e.sourceReference || '', label: e.label || '',
      clientName: e.clientName || '', beneficiaryName: e.beneficiaryName || '',
      amount: Number(e.amount || 0), reference: e.reference || '',
      paymentMethod: e.paymentMethod || '',
    });
    setActiveTab('entries');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!entryForm.label.trim()) { notifyError('Le libellé est obligatoire.'); return; }
    if (entryForm.amount <= 0)   { notifyError('Le montant doit être supérieur à 0.'); return; }
    if (!entryForm.accountId) { notifyError('Veuillez sélectionner un compte.'); return; }
    setSavingEntry(true);
    try {
      const wasEditing = Boolean(entryForm.id);
      const editingId  = entryForm.id;
      const isIncome = ['INCOME', 'REVENUE'].includes(entryForm.entryType);
      const payload: AccountingEntryPayload = {
        reference: entryForm.reference.trim() || undefined,
        entryType: entryForm.entryType,
        module: entryForm.module,
        sourceReference: entryForm.sourceReference || undefined,
        label: entryForm.label.trim(),
        clientName: entryForm.clientName || undefined,
        beneficiaryName: entryForm.beneficiaryName || undefined,
        debitAccountId: isIncome ? undefined : entryForm.accountId,
        creditAccountId: isIncome ? entryForm.accountId : undefined,
        amount: Number(entryForm.amount),
        paymentMethod: entryForm.paymentMethod || undefined,
        status: 'PENDING',
      };

      if (wasEditing) {
        await updateAccountingEntry(editingId, payload);
        notify('Écriture modifiée.');
      } else {
        await createAccountingEntry(payload);
        notify('Écriture créée.');
      }
      resetEntry();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer l\'écriture.');
    } finally {
      setSavingEntry(false);
    }
  }

  async function handleValidateEntry(ref: string) {
    setActionSaving(ref);
    try {
      await validateAccountingEntry(ref);
      notify(`Écriture ${ref} validée.`);
      await load();
    } catch {
      notifyError('Impossible de valider cette écriture.');
    } finally {
      setActionSaving(null);
    }
  }

  async function handleRejectEntry(ref: string) {
    if (!confirm(`Rejeter l'écriture ${ref} ?`)) return;
    setActionSaving(ref);
    try {
      await rejectAccountingEntry(ref);
      notify(`Écriture ${ref} rejetée.`);
      await load();
    } catch {
      notifyError('Impossible de rejeter cette écriture.');
    } finally {
      setActionSaving(null);
    }
  }

  // ── Filtres écritures ──
  const filteredEntries = entries.filter(e => {
    const matchFilter = entryFilter === 'ALL' || e.status === entryFilter || e.entryType === entryFilter;
    const matchSearch = !search ||
      e.label?.toLowerCase().includes(search.toLowerCase()) ||
      e.reference?.toLowerCase().includes(search.toLowerCase()) ||
      e.sourceReference?.toLowerCase().includes(search.toLowerCase()) ||
      e.module?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  // ── Stats ──
  const totalRevenue  = entries.filter(e => ['INCOME', 'REVENUE'].includes(e.entryType) && e.status === 'VALIDATED').reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalExpense  = entries.filter(e => ['OUTCOME', 'EXPENSE'].includes(e.entryType) && e.status === 'VALIDATED').reduce((s, e) => s + Number(e.amount || 0), 0);
  const pendingCount  = entries.filter(e => e.status === 'PENDING').length;
  const revenueTotal = dashboard?.totalIncome ?? totalRevenue;
  const expenseTotal = dashboard?.totalToPay ?? totalExpense;

  const tabs = [
    { key: 'dashboard', label: 'Tableau de bord' },
    { key: 'accounts',  label: `Comptes (${accounts.length})` },
    { key: 'entries',   label: `Écritures (${entries.length})` },
  ];

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Comptabilité</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les comptes, écritures et validez les entrées comptables.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition">
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Stats globales ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total produits',     value: formatCurrency(revenueTotal),  icon: TrendingUp,  color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total charges',      value: formatCurrency(expenseTotal),  icon: TrendingDown,color: 'bg-red-50 text-red-600'         },
          { label: 'Résultat net',       value: formatCurrency(revenueTotal - expenseTotal), icon: Wallet, color: 'bg-blue-50 text-sankofa-blue' },
          { label: 'Écritures en attente',value: `${pendingCount}`,                                       icon: Clock,       color: pendingCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400' },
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

      {/* ── Onglets ── */}
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1 w-max">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`rounded-xl px-4 py-2 text-sm font-black transition ${
              activeTab === tab.key
                ? 'bg-sankofa-blue text-white'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab Dashboard ── */}
      {activeTab === 'dashboard' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <BookOpen size={18}/> Résumé comptable
            </h2>
            {loading ? (
              <p className="mt-4 text-sm text-slate-400">Chargement...</p>
            ) : (
              <div className="mt-4 space-y-3">
                {[
                  { label: 'Produits encaissés',  value: formatCurrency(revenueTotal),  cls: 'text-emerald-600' },
                  { label: 'Charges décaissées',  value: formatCurrency(expenseTotal),  cls: 'text-red-600'     },
                  { label: 'Résultat net',        value: formatCurrency(revenueTotal - expenseTotal), cls: 'text-sankofa-blue font-black' },
                  { label: 'Nb comptes actifs',   value: `${accounts.filter(a => a.status !== 'ARCHIVED').length}`, cls: 'text-slate-700'   },
                  { label: 'Nb écritures totales',value: `${entries.length}`,                                        cls: 'text-slate-700'   },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm font-bold text-slate-600">{row.label}</span>
                    <span className={`text-sm font-black ${row.cls}`}>{row.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <Clock size={18}/> Écritures en attente ({pendingCount})
            </h2>
            <div className="mt-4 space-y-3">
              {entries.filter(e => e.status === 'PENDING').slice(0, 5).map(e => (
                <div key={e.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-black text-sankofa-navy">{e.label}</p>
                    <p className="text-xs text-slate-500">{e.reference || '—'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-black ${['INCOME', 'REVENUE'].includes(e.entryType) ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(e.amount)}
                    </span>
                    <button
                      onClick={() => handleValidateEntry(e.reference)}
                      disabled={actionSaving === e.reference}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white hover:bg-emerald-700 disabled:opacity-60 transition">
                      <CheckCircle2 size={12} className="inline mr-1"/>
                      {actionSaving === e.reference ? '...' : 'Valider'}
                    </button>
                  </div>
                </div>
              ))}
              {pendingCount === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">Aucune écriture en attente. ✅</p>
              )}
              {pendingCount > 5 && (
                <button onClick={() => setActiveTab('entries')}
                  className="w-full rounded-xl border border-slate-200 py-2 text-xs font-black text-slate-500 hover:bg-slate-50 transition">
                  Voir toutes les écritures →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Tab Comptes ── */}
      {activeTab === 'accounts' && (
        <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <form onSubmit={submitAccount}
            className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
              <Plus size={18}/>
              {accountForm.id ? 'Modifier le compte' : 'Créer un compte'}
            </h2>
            <Field label="Nom du compte *">
              <input value={accountForm.name}
                onChange={e => setAccountForm({ ...accountForm, name: e.target.value })}
                className="input" placeholder="Ex: Caisse principale"/>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Référence">
                <input value={accountForm.reference}
                  onChange={e => setAccountForm({ ...accountForm, reference: e.target.value })}
                  className="input" placeholder="Ex: ACC-512"/>
              </Field>
              <Field label="Type">
                <select value={accountForm.accountType}
                  onChange={e => setAccountForm({ ...accountForm, accountType: e.target.value })}
                  className="input">
                  <option value="OPERATING">Opérationnel</option>
                  <option value="ESCROW">Séquestre</option>
                  <option value="PROJECT">Projet</option>
                  <option value="COPROPRIETE">Copropriété</option>
                  <option value="TONTINE">Épargne Pierre</option>
                </select>
              </Field>
            </div>
            <Field label="Module">
              <input value={accountForm.module}
                onChange={e => setAccountForm({ ...accountForm, module: e.target.value })}
                className="input" placeholder="Ex: ACQUISITION"/>
            </Field>
            <Field label="Solde initial">
              <input type="number" value={accountForm.openingBalance}
                onChange={e => setAccountForm({ ...accountForm, openingBalance: Number(e.target.value), currentBalance: Number(e.target.value) })}
                className="input"/>
            </Field>
            <div className="flex gap-2 pt-2">
              <button disabled={savingAccount}
                className="btn-primary flex-1 justify-center disabled:opacity-60">
                <CheckCircle2 size={16} className="mr-1 inline"/>
                {savingAccount ? 'Enregistrement...' : accountForm.id ? 'Modifier' : 'Créer le compte'}
              </button>
              {accountForm.id && (
                <button type="button" onClick={resetAccount}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3">
              <p className="font-black text-sankofa-navy">Plan comptable ({accounts.length} comptes)</p>
            </div>
            {accounts.length === 0 ? (
              <p className="p-8 text-center font-bold text-slate-400">Aucun compte comptable.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                    <th className="px-5 py-3">Référence</th>
                    <th className="px-5 py-3">Nom</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Solde</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(a => (
                    <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                      <td className="px-5 py-3 font-black text-slate-400">{a.reference || '—'}</td>
                      <td className="px-5 py-3 font-black text-sankofa-navy">{a.name}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                          {accountTypeLabel(a.accountType)}
                        </span>
                      </td>
                      <td className={`px-5 py-3 font-black ${Number(a.currentBalance) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {formatCurrency(a.currentBalance)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => editAccount(a)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                            Modifier
                          </button>
                          {a.status !== 'ARCHIVED' && (
                            <button onClick={() => handleArchiveAccount(a.id)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-black text-slate-400 hover:bg-slate-50 transition">
                              <XCircle size={12} className="inline"/>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── Tab Écritures ── */}
      {activeTab === 'entries' && (
        <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <form onSubmit={submitEntry}
            className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
              <Plus size={18}/>
              {entryForm.id ? 'Modifier l\'écriture' : 'Nouvelle écriture'}
            </h2>
            <Field label="Compte *">
              <select value={entryForm.accountId}
                onChange={e => setEntryForm({ ...entryForm, accountId: e.target.value })}
                className="input">
                <option value="">Choisir un compte...</option>
                {accounts.filter(a => a.status !== 'ARCHIVED').map(a => (
                  <option key={a.id} value={a.id}>
                    {a.reference ? `${a.reference} - ` : ''}{a.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Libellé *">
              <input value={entryForm.label}
                onChange={e => setEntryForm({ ...entryForm, label: e.target.value })}
                className="input" placeholder="Ex: Règlement facture fournisseur"/>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select value={entryForm.entryType}
                  onChange={e => setEntryForm({ ...entryForm, entryType: e.target.value })}
                  className="input">
                    <option value="INCOME">Entrée</option>
                    <option value="OUTCOME">Sortie</option>
                    <option value="REVENUE">Produit</option>
                    <option value="EXPENSE">Charge</option>
                </select>
              </Field>
              <Field label="Montant (FCFA) *">
                <input type="number" min={0} value={entryForm.amount}
                  onChange={e => setEntryForm({ ...entryForm, amount: Number(e.target.value) })}
                  className="input"/>
              </Field>
            </div>
            <Field label="Référence">
              <input value={entryForm.reference}
                onChange={e => setEntryForm({ ...entryForm, reference: e.target.value })}
                className="input" placeholder="Ex: FACT-2025-001"/>
            </Field>
            <Field label="Module *">
              <input value={entryForm.module}
                onChange={e => setEntryForm({ ...entryForm, module: e.target.value })}
                className="input" placeholder="Ex: ACQUISITION"/>
            </Field>
            <Field label="Référence source">
              <input value={entryForm.sourceReference}
                onChange={e => setEntryForm({ ...entryForm, sourceReference: e.target.value })}
                className="input" placeholder="Ex: FACT-2025-001"/>
            </Field>
            <Field label="Client">
              <input value={entryForm.clientName}
                onChange={e => setEntryForm({ ...entryForm, clientName: e.target.value })}
                className="input"/>
            </Field>
            <Field label="Bénéficiaire">
              <input value={entryForm.beneficiaryName}
                onChange={e => setEntryForm({ ...entryForm, beneficiaryName: e.target.value })}
                className="input"/>
            </Field>
            <Field label="Moyen de paiement">
              <input value={entryForm.paymentMethod}
                onChange={e => setEntryForm({ ...entryForm, paymentMethod: e.target.value })}
                className="input"/>
            </Field>
            <div className="flex gap-2 pt-2">
              <button disabled={savingEntry}
                className="btn-primary flex-1 justify-center disabled:opacity-60">
                <CheckCircle2 size={16} className="mr-1 inline"/>
                {savingEntry ? 'Enregistrement...' : entryForm.id ? 'Modifier' : 'Créer l\'écriture'}
              </button>
              {entryForm.id && (
                <button type="button" onClick={resetEntry}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <Search size={16} className="text-slate-400"/>
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Libellé, référence..."
                  className="w-44 text-sm outline-none"/>
              </div>
              <select value={entryFilter} onChange={e => setEntryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                <option value="ALL">Tous</option>
                <option value="PENDING">En attente</option>
                <option value="VALIDATED">Validées</option>
                <option value="REJECTED">Rejetées</option>
                <option value="INCOME">Entrées</option>
                <option value="OUTCOME">Sorties</option>
              </select>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {filteredEntries.length === 0 ? (
                <p className="p-8 text-center font-bold text-slate-400">Aucune écriture.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                        <th className="px-5 py-3">Libellé</th>
                        <th className="px-5 py-3">Type</th>
                        <th className="px-5 py-3">Montant</th>
                        <th className="px-5 py-3">Statut</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEntries.map(e => (
                        <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                          <td className="px-5 py-3">
                            <p className="font-black text-sankofa-navy">{e.label}</p>
                            <p className="text-xs text-slate-400">{e.reference || '—'}</p>
                          </td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-black ${entryTypeClass(e.entryType)}`}>
                              {entryTypeLabel(e.entryType)}
                            </span>
                          </td>
                          <td className={`px-5 py-3 font-black ${['INCOME', 'REVENUE'].includes(e.entryType) ? 'text-emerald-600' : 'text-red-600'}`}>
                            {formatCurrency(e.amount)}
                          </td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-black ${entryStatusClass(e.status)}`}>
                              {entryStatusLabel(e.status)}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-400">
                            {e.createdAt ? new Date(e.createdAt).toLocaleDateString('fr-FR') : '—'}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex gap-2">
                              <button onClick={() => editEntry(e)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                                Modifier
                              </button>
                              {e.status === 'PENDING' && (
                                <>
                                  <button
                                    onClick={() => handleValidateEntry(e.reference)}
                                    disabled={actionSaving === e.reference}
                                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white hover:bg-emerald-700 disabled:opacity-60 transition">
                                    <CheckCircle2 size={12} className="inline mr-1"/>
                                    {actionSaving === e.reference ? '...' : 'Valider'}
                                  </button>
                                  <button
                                    onClick={() => handleRejectEntry(e.reference)}
                                    disabled={actionSaving === e.reference}
                                    className="rounded-lg bg-red-500 px-2.5 py-1.5 text-xs font-black text-white hover:bg-red-600 disabled:opacity-60 transition">
                                    <XCircle size={12} className="inline mr-1"/>
                                    Rejeter
                                  </button>
                                </>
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
        </div>
      )}
    </div>
  );
}

// ── Composant Field ────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}