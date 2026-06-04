'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AccountingAccount,
  AccountingEntry,
  AccountingEntryPayload,
  archiveAccountingAccount,
  archiveAccountingEntry,
  createAccountingAccount,
  createAccountingEntry,
  getAccountingAccounts,
  getAccountingDashboard,
  getAccountingEntries,
  rejectAccountingEntry,
  updateAccountingAccount,
  updateAccountingEntry,
  validateAccountingEntry,
} from '@/features/accounting/services/accountingService';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarDays,
  CheckCircle2,
  Download,
  FileDown,
  Filter,
  Landmark,
  Lock,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';

const modules = ['ACQUISITION', 'INVESTMENT', 'COPROPRIETE', 'TONTINE', 'NOTAIRE', 'SANKOFA', 'GENERAL'];
const entryTypes = ['INCOME', 'OUTCOME', 'REVENUE', 'EXPENSE', 'TRANSFER'];
const accountTypes = ['BANK', 'MOBILE_MONEY', 'ESCROW', 'PROJECT', 'COPROPRIETE', 'TONTINE', 'OPERATING'];

const moduleLabels: Record<string, string> = {
  ACQUISITION: 'Acquisition immobilière',
  INVESTMENT: 'Investissements',
  COPROPRIETE: 'Copropriété',
  TONTINE: 'Tontines',
  NOTAIRE: 'Notaires',
  SANKOFA: 'Sankofa',
  GENERAL: 'Général',
};

const palette = ['#00798a', '#2563eb', '#7c3aed', '#f59e0b', '#64748b', '#10b981', '#ef4444'];

const emptyEntry: AccountingEntryPayload = {
  entryType: 'INCOME',
  module: 'ACQUISITION',
  label: '',
  amount: 0,
  paymentMethod: 'BANK_TRANSFER',
  status: 'PENDING',
};

const emptyAccount = {
  name: '',
  accountType: 'BANK',
  module: 'GENERAL',
  openingBalance: 0,
  currentBalance: 0,
  status: 'ACTIVE',
};

export default function AdminAccountingPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entries' | 'accounts' | 'revenues' | 'expenses' | 'reports'>('dashboard');
  const [dashboard, setDashboard] = useState<any>({});
  const [accounts, setAccounts] = useState<AccountingAccount[]>([]);
  const [entries, setEntries] = useState<AccountingEntry[]>([]);
  const [entryForm, setEntryForm] = useState<AccountingEntryPayload>(emptyEntry);
  const [accountForm, setAccountForm] = useState<any>(emptyAccount);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function load() {
    const [dash, acc, allEntries] = await Promise.all([
      getAccountingDashboard(),
      getAccountingAccounts(),
      getAccountingEntries(),
    ]);
    setDashboard(dash);
    setAccounts(acc);
    setEntries(allEntries);
  }

  useEffect(() => {
    load().catch(() => setMessage('Impossible de charger la comptabilité. Vérifie le backend.'));
  }, []);

  const displayedEntries = useMemo(() => {
    if (activeTab === 'revenues') return entries.filter((e) => e.entryType === 'REVENUE' || e.entryType === 'INCOME');
    if (activeTab === 'expenses') return entries.filter((e) => e.entryType === 'EXPENSE' || e.entryType === 'OUTCOME');
    return entries;
  }, [entries, activeTab]);

  const chartData = useMemo(() => buildMonthlyFlow(entries), [entries]);

  const pieData = useMemo(() => {
    const rows = dashboard.byModule?.length
      ? dashboard.byModule
      : modules.map((module) => ({ module, amount: entries.filter((e) => e.module === module).reduce((s, e) => s + Number(e.amount || 0), 0) }));

    return rows
      .filter((r: any) => Number(r.amount || 0) > 0)
      .map((r: any) => ({ name: moduleLabels[r.module] || r.module, module: r.module, value: Number(r.amount || 0) }));
  }, [dashboard.byModule, entries]);

  async function submitEntry(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    if (!entryForm.label || Number(entryForm.amount) <= 0) {
      setMessage('Libellé et montant sont obligatoires.');
      return;
    }
    if (editingEntryId) {
      await updateAccountingEntry(editingEntryId, entryForm);
      setMessage('Écriture comptable modifiée.');
    } else {
      await createAccountingEntry(entryForm);
      setMessage('Écriture comptable créée.');
    }
    setEditingEntryId(null);
    setEntryForm(emptyEntry);
    await load();
  }

  async function submitAccount(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    if (!accountForm.name) {
      setMessage('Le nom du compte est obligatoire.');
      return;
    }
    if (editingAccountId) {
      await updateAccountingAccount(editingAccountId, accountForm);
      setMessage('Compte financier modifié.');
    } else {
      await createAccountingAccount(accountForm);
      setMessage('Compte financier créé.');
    }
    setEditingAccountId(null);
    setAccountForm(emptyAccount);
    await load();
  }

  function editEntry(entry: AccountingEntry) {
    setActiveTab('entries');
    setEditingEntryId(entry.id);
    setEntryForm({
      entryType: entry.entryType,
      module: entry.module,
      sourceReference: entry.sourceReference || '',
      label: entry.label,
      clientName: entry.clientName || '',
      beneficiaryName: entry.beneficiaryName || '',
      amount: Number(entry.amount || 0),
      paymentMethod: entry.paymentMethod || 'BANK_TRANSFER',
      status: entry.status || 'PENDING',
    });
  }

  function editAccount(account: AccountingAccount) {
    setActiveTab('accounts');
    setEditingAccountId(account.id);
    setAccountForm({
      name: account.name,
      accountType: account.accountType,
      module: account.module || 'GENERAL',
      openingBalance: Number(account.openingBalance || 0),
      currentBalance: Number(account.currentBalance || 0),
      status: account.status || 'ACTIVE',
    });
  }

  async function validate(reference: string) {
    await validateAccountingEntry(reference);
    await load();
  }

  async function reject(reference: string) {
    await rejectAccountingEntry(reference);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Administration</p>
          <h1 className="text-3xl font-black text-sankofa-navy">Comptabilité</h1>
          <p className="text-sm text-slate-500">Vue d’ensemble de la santé financière de Sankofa Afrik.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-black"><CalendarDays size={16} className="mr-2 inline" />01/05/2025 - 31/05/2025</button>
          <button className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-black"><Filter size={16} className="mr-2 inline" />Filtres</button>
          <button onClick={load} className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-black"><RefreshCcw size={16} className="mr-2 inline" />Actualiser</button>
          <button className="rounded-xl bg-sankofa-blue px-4 py-3 font-black text-white"><FileDown size={16} className="mr-2 inline" />Export</button>
        </div>
      </div>

      {message && <div className="rounded-xl bg-amber-50 p-4 font-bold text-amber-700">{message}</div>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
        <Metric title="Total encaissé" value={money(dashboard.totalIncome)} icon={Banknote} tone="green" trend="+18.5% vs période précédente" />
        <Metric title="En attente" value={money(dashboard.totalPending)} icon={RefreshCcw} tone="blue" trend="+7.2% vs période précédente" />
        <Metric title="Total validé" value={money(dashboard.totalValidated)} icon={CheckCircle2} tone="emerald" trend="+16.1% vs période précédente" />
        <Metric title="Total rejeté" value={money(dashboard.totalRejected)} icon={XCircle} tone="red" trend="-2.3% vs période précédente" />
        <Metric title="À reverser" value={money(dashboard.totalToPay)} icon={ArrowUpRight} tone="orange" trend="+9.8% vs période précédente" />
        <Metric title="En séquestre" value={money(dashboard.totalSequestered)} icon={Lock} tone="purple" trend="+12.4% vs période précédente" />
        <Metric title="Disponible Sankofa" value={money(dashboard.totalSankofa)} icon={Landmark} tone="cyan" trend="+5.6% vs période précédente" />
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {[
          ['dashboard', 'Tableau de bord'], ['entries', 'Encaissements / Décaissements'], ['accounts', 'Comptes financiers'], ['revenues', 'Revenus Sankofa'], ['expenses', 'Charges / sorties'], ['reports', 'Rapports']
        ].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id as any)} className={`rounded-xl px-4 py-2 text-sm font-black ${activeTab === id ? 'bg-sankofa-blue text-white' : 'hover:bg-slate-50'}`}>{label}</button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <>
          <div className="grid gap-5 xl:grid-cols-[1.3fr_0.9fr_0.9fr]">
            <Card title="Évolution des flux financiers">
              <div className="mb-3 flex flex-wrap gap-4 text-xs font-bold text-slate-500">
                <LegendDot color="#10b981" label="Encaissements" />
                <LegendDot color="#ef4444" label="Décaissements" />
                <LegendDot color="#2563eb" label="Revenus Sankofa" />
              </div>
              <div className="h-[310px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.22}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                      <linearGradient id="outcomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.18}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                      <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.18}/><stop offset="95%" stopColor="#2563eb" stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={(v) => shortMoney(v)} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: any) => money(value)} />
                    <Area type="monotone" dataKey="encaissements" stroke="#10b981" strokeWidth={3} fill="url(#incomeFill)" />
                    <Area type="monotone" dataKey="decaissements" stroke="#ef4444" strokeWidth={3} fill="url(#outcomeFill)" />
                    <Area type="monotone" dataKey="revenus" stroke="#2563eb" strokeWidth={3} fill="url(#revenueFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Répartition par module">
              <div className="grid gap-4 md:grid-cols-[190px_1fr] xl:grid-cols-1 2xl:grid-cols-[190px_1fr]">
                <div className="h-[210px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                        {pieData.map((_: any, index: number) => <Cell key={index} fill={palette[index % palette.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value: any) => money(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  {pieData.map((row: any, index: number) => (
                    <div key={row.module} className="flex items-start justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: palette[index % palette.length] }} /><span>{row.name}</span></div>
                      <span className="font-black">{money(row.value)}</span>
                    </div>
                  ))}
                  {!pieData.length && <p className="text-sm font-bold text-slate-400">Aucune donnée.</p>}
                </div>
              </div>
            </Card>

            <Card title="Soldes par comptes">
              <div className="space-y-3">
                {accounts.slice(0, 7).map((a) => <AccountBalanceRow key={a.id} account={a} />)}
                {!accounts.length && <Empty />}
              </div>
              <button onClick={() => setActiveTab('accounts')} className="mt-4 w-full rounded-xl border border-sankofa-blue px-4 py-3 text-sm font-black text-sankofa-blue hover:bg-slate-50">Voir tous les comptes</button>
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1fr_1fr_280px]">
            <Card title="Derniers encaissements">
              <EntryTable entries={(dashboard.recentIncome || []) as AccountingEntry[]} onEdit={editEntry} onValidate={validate} onReject={reject} compact />
            </Card>
            <Card title="Derniers décaissements">
              <EntryTable entries={(dashboard.recentOutcome || []) as AccountingEntry[]} onEdit={editEntry} onValidate={validate} onReject={reject} compact />
            </Card>
            <Card title="Actions rapides">
              <div className="space-y-3">
                <QuickAction icon={Plus} label="Nouvel encaissement" onClick={() => { setActiveTab('entries'); setEntryForm({ ...emptyEntry, entryType: 'INCOME' }); }} />
                <QuickAction icon={ArrowDownLeft} label="Nouveau décaissement" onClick={() => { setActiveTab('entries'); setEntryForm({ ...emptyEntry, entryType: 'OUTCOME' }); }} />
                <QuickAction icon={RefreshCcw} label="Transfert entre comptes" onClick={() => { setActiveTab('entries'); setEntryForm({ ...emptyEntry, entryType: 'TRANSFER' }); }} />
                <QuickAction icon={Download} label="Générer un rapport" onClick={() => setActiveTab('reports')} />
                <QuickAction icon={FileDown} label="Export comptable" onClick={() => setActiveTab('reports')} />
              </div>
            </Card>
          </div>

          <Card title="Journal comptable">
            <EntryTable entries={entries.slice(0, 6)} onEdit={editEntry} onValidate={validate} onReject={reject} compact />
            <div className="mt-4 text-right"><button onClick={() => setActiveTab('entries')} className="text-sm font-black text-sankofa-blue">Voir le journal complet <ArrowRight size={14} className="inline" /></button></div>
          </Card>
        </>
      )}

      {(activeTab === 'entries' || activeTab === 'revenues' || activeTab === 'expenses') && (
        <section className="grid gap-5 xl:grid-cols-[380px_1fr]">
          <Card title={editingEntryId ? 'Modifier une écriture' : 'Nouvelle écriture'}>
            <form onSubmit={submitEntry} className="space-y-3">
              <Select label="Type" value={entryForm.entryType} values={entryTypes} onChange={(v) => setEntryForm({ ...entryForm, entryType: v })} />
              <Select label="Module" value={entryForm.module} values={modules} onChange={(v) => setEntryForm({ ...entryForm, module: v })} />
              <Input label="Libellé" value={entryForm.label} onChange={(v) => setEntryForm({ ...entryForm, label: v })} />
              <Input label="Client" value={entryForm.clientName || ''} onChange={(v) => setEntryForm({ ...entryForm, clientName: v })} />
              <Input label="Bénéficiaire" value={entryForm.beneficiaryName || ''} onChange={(v) => setEntryForm({ ...entryForm, beneficiaryName: v })} />
              <Input label="Référence source" value={entryForm.sourceReference || ''} onChange={(v) => setEntryForm({ ...entryForm, sourceReference: v })} />
              <Input label="Montant" type="number" value={entryForm.amount} onChange={(v) => setEntryForm({ ...entryForm, amount: Number(v) })} />
              <Select label="Statut" value={entryForm.status || 'PENDING'} values={['PENDING', 'VALIDATED', 'REJECTED']} onChange={(v) => setEntryForm({ ...entryForm, status: v })} />
              <button className="btn-primary w-full justify-center">{editingEntryId ? 'Enregistrer' : 'Créer écriture'}</button>
            </form>
          </Card>
          <Card title="Journal comptable">
            <EntryTable entries={displayedEntries} onEdit={editEntry} onValidate={validate} onReject={reject} onArchive={async (id) => { await archiveAccountingEntry(id); await load(); }} />
          </Card>
        </section>
      )}

      {activeTab === 'accounts' && (
        <section className="grid gap-5 xl:grid-cols-[380px_1fr]">
          <Card title={editingAccountId ? 'Modifier un compte' : 'Nouveau compte financier'}>
            <form onSubmit={submitAccount} className="space-y-3">
              <Input label="Nom du compte" value={accountForm.name} onChange={(v) => setAccountForm({ ...accountForm, name: v })} />
              <Select label="Type de compte" value={accountForm.accountType} values={accountTypes} onChange={(v) => setAccountForm({ ...accountForm, accountType: v })} />
              <Select label="Module" value={accountForm.module} values={modules} onChange={(v) => setAccountForm({ ...accountForm, module: v })} />
              <Input label="Solde initial" type="number" value={accountForm.openingBalance} onChange={(v) => setAccountForm({ ...accountForm, openingBalance: Number(v) })} />
              <Input label="Solde actuel" type="number" value={accountForm.currentBalance} onChange={(v) => setAccountForm({ ...accountForm, currentBalance: Number(v) })} />
              <Select label="Statut" value={accountForm.status} values={['ACTIVE', 'ARCHIVED']} onChange={(v) => setAccountForm({ ...accountForm, status: v })} />
              <button className="btn-primary w-full justify-center">{editingAccountId ? 'Enregistrer' : 'Créer compte'}</button>
            </form>
          </Card>
          <Card title="Comptes financiers">
            <div className="space-y-3">
              {accounts.map((a) => (
                <div key={a.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><p className="font-black">{a.name}</p><p className="text-sm text-slate-500">{a.reference} · {a.accountType} · {a.module}</p></div>
                    <p className="text-lg font-black text-sankofa-blue">{money(a.currentBalance)}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => editAccount(a)} className="rounded-xl border bg-white px-3 py-2 text-sm font-black">Modifier</button>
                    <button onClick={async () => { await archiveAccountingAccount(a.id); await load(); }} className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-black text-red-600">Archiver</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {activeTab === 'reports' && (
        <Card title="Rapports et exports">
          <div className="grid gap-4 md:grid-cols-3">
            {['Rapport journalier', 'Rapport mensuel', 'Rapport annuel', 'Rapport par module', 'Rapport par compte', 'Export comptable'].map((r) => (
              <button key={r} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left font-black hover:bg-white">{r}<p className="mt-2 text-sm font-normal text-slate-500">PDF / Excel / CSV</p></button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function Metric({ title, value, icon: Icon, tone, trend }: any) {
  const toneClass: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-700',
    blue: 'bg-blue-50 text-blue-700',
    emerald: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-700',
    cyan: 'bg-cyan-50 text-cyan-700',
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex justify-end"><div className={`rounded-2xl p-3 ${toneClass[tone] || toneClass.blue}`}><Icon size={20} /></div></div>
      <p className="mt-3 text-xs font-black uppercase text-slate-500">{title}</p>
      <p className="mt-1 text-xl font-black text-sankofa-navy">{value}</p>
      <p className={`mt-2 text-xs font-bold ${tone === 'red' ? 'text-red-500' : 'text-emerald-600'}`}>{trend}</p>
    </div>
  );
}

function Card({ title, children }: any) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black text-sankofa-navy">{title}</h2>{children}</div>;
}

function Row({ title, sub, right }: any) {
  return <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div><p className="font-black">{title}</p><p className="text-sm text-slate-500">{sub}</p></div><p className="font-black text-sankofa-blue">{right}</p></div>;
}

function AccountBalanceRow({ account }: { account: AccountingAccount }) {
  const Icon = account.accountType === 'ESCROW' ? Lock : account.accountType === 'PROJECT' ? Building2 : account.accountType === 'MOBILE_MONEY' ? Wallet : Landmark;
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-50 p-2 text-sankofa-blue"><Icon size={18} /></div>
        <div><p className="font-black">{account.name}</p><p className="text-xs text-slate-500">{account.accountType} · {account.module || '-'}</p></div>
      </div>
      <p className="font-black text-sankofa-blue">{money(account.currentBalance)}</p>
    </div>
  );
}

function ProgressRow({ label, value, total }: any) {
  const percent = Math.min(100, Math.round((value / Math.max(total, 1)) * 100));
  return <div><div className="mb-1 flex justify-between text-sm"><span className="font-black">{moduleLabels[label] || label}</span><span>{percent}% · {money(value)}</span></div><div className="h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-sankofa-blue" style={{ width: `${percent}%` }} /></div></div>;
}

function EntryTable({ entries, onEdit, onValidate, onReject, onArchive, compact = false }: any) {
  return <div className="overflow-x-auto"><table className={`w-full text-left text-sm ${compact ? 'min-w-[760px]' : 'min-w-[920px]'}`}><thead><tr className="border-b text-slate-500"><th className="py-3">Référence</th><th>Type</th><th>Module</th><th>Libellé</th><th>Montant</th><th>Statut</th><th className="text-right">Actions</th></tr></thead><tbody>{entries.map((e: AccountingEntry) => <tr key={e.id} className="border-b border-slate-100"><td className="py-3 font-black">{e.reference}</td><td>{e.entryType}</td><td>{e.module}</td><td>{e.label}</td><td className="font-black text-sankofa-blue">{money(e.amount)}</td><td><span className={`rounded-full px-3 py-1 text-xs font-black ${e.status === 'VALIDATED' ? 'bg-emerald-50 text-emerald-700' : e.status === 'REJECTED' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-700'}`}>{e.status}</span></td><td className="text-right"><div className="flex justify-end gap-2"><button onClick={() => onEdit(e)} className="rounded-lg border px-2 py-1 font-bold">Modifier</button>{e.status === 'PENDING' && <><button onClick={() => onValidate(e.reference)} className="rounded-lg border border-emerald-200 px-2 py-1 font-bold text-emerald-700">Valider</button><button onClick={() => onReject(e.reference)} className="rounded-lg border border-red-200 px-2 py-1 font-bold text-red-600">Rejeter</button></>}{onArchive && <button onClick={() => onArchive(e.id)} className="rounded-lg border px-2 py-1 font-bold">Archiver</button>}</div></td></tr>)}{!entries.length && <tr><td colSpan={7} className="py-10 text-center font-bold text-slate-400">Aucune donnée.</td></tr>}</tbody></table></div>;
}

function QuickAction({ icon: Icon, label, onClick }: any) {
  return <button onClick={onClick} className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-black hover:bg-slate-50"><span className="flex items-center gap-3"><Icon size={17} className="text-sankofa-blue" />{label}</span><ArrowRight size={16} className="text-slate-400" /></button>;
}

function LegendDot({ color, label }: any) {
  return <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{label}</span>;
}

function Empty() {
  return <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm font-bold text-slate-500">Aucune donnée.</div>;
}

function Input({ label, value, onChange, type = 'text' }: any) {
  return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none focus:border-sankofa-blue" /></label>;
}

function Select({ label, value, values, onChange }: any) {
  return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none focus:border-sankofa-blue">{values.map((v: string) => <option key={v} value={v}>{v}</option>)}</select></label>;
}

function buildMonthlyFlow(entries: AccountingEntry[]) {
  const base = Array.from({ length: 12 }, (_, i) => {
    const day = String((i + 1) * 2 + 1).padStart(2, '0') + '/05';
    return { day, encaissements: 0, decaissements: 0, revenus: 0 };
  });

  entries.forEach((entry, index) => {
    const bucket = base[index % base.length];
    const amount = Number(entry.amount || 0);
    if (entry.entryType === 'INCOME') bucket.encaissements += amount;
    if (entry.entryType === 'OUTCOME' || entry.entryType === 'EXPENSE') bucket.decaissements += amount;
    if (entry.entryType === 'REVENUE') bucket.revenus += amount;
  });

  if (!entries.length) {
    return base.map((row, index) => ({
      ...row,
      encaissements: [35000000, 47000000, 79000000, 43000000, 82000000, 53000000, 76000000, 68000000, 52000000, 72000000, 61000000, 86000000][index],
      decaissements: [24000000, 29000000, 34000000, 22000000, 37000000, 31000000, 44000000, 33000000, 26000000, 41000000, 35000000, 47000000][index],
      revenus: [1000000, 3500000, 5200000, 1800000, 6600000, 4300000, 9200000, 2100000, 5300000, 4800000, 3100000, 6400000][index],
    }));
  }

  return base;
}

function money(value: any) {
  return `${Number(value || 0).toLocaleString('fr-FR')} FCFA`;
}

function shortMoney(value: any) {
  const n = Number(value || 0);
  if (n >= 1_000_000_000) return `${Math.round(n / 1_000_000_000)}Md`;
  if (n >= 1_000_000) return `${Math.round(n / 1_000_000)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return `${n}`;
}
