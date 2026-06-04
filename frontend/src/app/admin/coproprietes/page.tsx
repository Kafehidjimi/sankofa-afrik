'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, CreditCard, FileText, HandCoins, Home, Plus, Users } from 'lucide-react';
import { createCharge, createCopropriete, createLot, createOwner, generateFundCall, getCharges, getCoproPayments, getCoproprietes, getFundCalls, getLots, getOwners, money, validateCoproPayment } from '@/features/copropriete/services/coproprieteService';

export default function AdminCoproprietesPage() {
  const [tab, setTab] = useState<'copro'|'owners'|'lots'|'charges'|'funds'|'payments'>('copro');
  const [copros, setCopros] = useState<any[]>([]);
  const [owners, setOwners] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [charges, setCharges] = useState<any[]>([]);
  const [funds, setFunds] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [coproForm, setCoproForm] = useState({ name: '', city: 'Abidjan', commune: '', address: '', description: '', managementFee: 0, bankAccountLabel: '', bankAccountNumber: '' });
  const [ownerForm, setOwnerForm] = useState({ fullName: '', email: '', phone: '', address: '' });
  const [lotForm, setLotForm] = useState({ coproprieteId: '', ownerId: '', lotReference: '', lotType: 'APPARTEMENT', floorLabel: '', surface: 0, quotePart: 0, lotValue: 0, currentValue: 0, estimatedRent: 0, monthlyCharge: 0 });
  const [chargeForm, setChargeForm] = useState({ coproprieteId: '', title: 'Gardiennage et entretien', description: '', chargeType: 'RECURRENT', frequency: 'MONTHLY', amount: 0, dueDay: 5 });
  const [fundForm, setFundForm] = useState({ coproprieteId: '', periodLabel: '', dueDate: new Date().toISOString().slice(0,10) });

  async function load() {
    const [c, o, l, ch, f, p] = await Promise.all([getCoproprietes(), getOwners(), getLots(), getCharges(), getFundCalls(), getCoproPayments()]);
    setCopros(c); setOwners(o); setLots(l); setCharges(ch); setFunds(f); setPayments(p);
    if (!lotForm.coproprieteId && c[0]) setLotForm((x)=>({ ...x, coproprieteId: c[0].id }));
    if (!chargeForm.coproprieteId && c[0]) setChargeForm((x)=>({ ...x, coproprieteId: c[0].id }));
    if (!fundForm.coproprieteId && c[0]) setFundForm((x)=>({ ...x, coproprieteId: c[0].id, periodLabel: `Charges ${new Date().toLocaleDateString('fr-FR', { month:'long', year:'numeric' })}` }));
  }
  useEffect(() => { load().catch(()=>setMessage('Impossible de charger les données copropriété.')); }, []);

  const totals = useMemo(() => ({
    monthly: lots.reduce((s,l)=>s+Number(l.monthlyCharge||0),0),
    pending: payments.filter(p=>p.status==='PENDING').length,
    reserve: copros.reduce((s,c)=>s+Number(c.reserveFundBalance||0),0)
  }), [lots, payments, copros]);

  async function submit(kind: string, e: React.FormEvent) {
    e.preventDefault(); setMessage('');
    try {
      if (kind === 'copro') { await createCopropriete(coproForm); setCoproForm({ name: '', city: 'Abidjan', commune: '', address: '', description: '', managementFee: 0, bankAccountLabel: '', bankAccountNumber: '' }); }
      if (kind === 'owner') { await createOwner(ownerForm); setOwnerForm({ fullName: '', email: '', phone: '', address: '' }); }
      if (kind === 'lot') { await createLot({ ...lotForm, surface:Number(lotForm.surface), quotePart:Number(lotForm.quotePart), lotValue:Number(lotForm.lotValue), currentValue:Number(lotForm.currentValue), estimatedRent:Number(lotForm.estimatedRent), monthlyCharge:Number(lotForm.monthlyCharge), ownerId: lotForm.ownerId || null }); }
      if (kind === 'charge') { await createCharge({ ...chargeForm, amount:Number(chargeForm.amount), dueDay:Number(chargeForm.dueDay) }); }
      if (kind === 'fund') { await generateFundCall(fundForm); }
      setMessage('Opération effectuée.'); await load();
    } catch (e: any) { setMessage(e?.response?.data?.message || e?.response?.data || 'Opération impossible.'); }
  }

  async function validate(reference: string) { await validateCoproPayment(reference); setMessage('Paiement de charge validé.'); await load(); }

  const tabs = [
    ['copro','Copropriétés', Building2], ['owners','Copropriétaires', Users], ['lots','Lots', Home], ['charges','Charges', HandCoins], ['funds','Appels de fonds', FileText], ['payments','Paiements', CreditCard]
  ] as const;

  return <div className="space-y-6">
    <div><h1 className="text-3xl font-black text-sankofa-navy">V21 — Copropriété immobilière</h1><p className="text-sm text-slate-500">Gestion syndic : copropriétés, lots, copropriétaires, charges, appels de fonds et paiements.</p></div>
    <div className="grid gap-4 md:grid-cols-3"><Stat title="Charges mensuelles" value={money(totals.monthly)} /><Stat title="Paiements à valider" value={String(totals.pending)} /><Stat title="Solde compte copropriété" value={money(totals.reserve)} /></div>
    <div className="flex flex-wrap gap-2">{tabs.map(([k,label,Icon])=><button key={k} onClick={()=>setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-black ${tab===k?'bg-sankofa-blue text-white':'border border-slate-200 bg-white text-slate-700'}`}><Icon size={16} className="mr-2 inline"/>{label}</button>)}</div>
    {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}

    {tab==='copro' && <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><Card title="Créer une copropriété"><form onSubmit={(e)=>submit('copro',e)} className="space-y-3"><Input label="Nom" value={coproForm.name} onChange={v=>setCoproForm({...coproForm,name:v})} required/><Input label="Ville" value={coproForm.city} onChange={v=>setCoproForm({...coproForm,city:v})}/><Input label="Commune" value={coproForm.commune} onChange={v=>setCoproForm({...coproForm,commune:v})}/><Input label="Adresse" value={coproForm.address} onChange={v=>setCoproForm({...coproForm,address:v})}/><Input label="Compte copropriété" value={coproForm.bankAccountLabel} onChange={v=>setCoproForm({...coproForm,bankAccountLabel:v})}/><Input label="N° compte" value={coproForm.bankAccountNumber} onChange={v=>setCoproForm({...coproForm,bankAccountNumber:v})}/><Input label="Frais gestion Sankofa" type="number" value={coproForm.managementFee} onChange={v=>setCoproForm({...coproForm,managementFee:Number(v)})}/><button className="btn-primary"><Plus size={16}/> Créer</button></form></Card><List items={copros} render={(c)=><Row key={c.id} title={c.name} sub={`${c.reference} · ${c.city || ''} ${c.commune || ''}`} right={`${c.lotCount} lots · ${money(c.totalMonthlyCharges)}/mois`} />} /></section>}

    {tab==='owners' && <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><Card title="Ajouter copropriétaire"><form onSubmit={(e)=>submit('owner',e)} className="space-y-3"><Input required label="Nom complet" value={ownerForm.fullName} onChange={v=>setOwnerForm({...ownerForm,fullName:v})}/><Input label="Email" value={ownerForm.email} onChange={v=>setOwnerForm({...ownerForm,email:v})}/><Input label="Téléphone" value={ownerForm.phone} onChange={v=>setOwnerForm({...ownerForm,phone:v})}/><Input label="Adresse" value={ownerForm.address} onChange={v=>setOwnerForm({...ownerForm,address:v})}/><button className="btn-primary"><Plus size={16}/> Ajouter</button></form></Card><List items={owners} render={(o)=><Row key={o.id} title={o.fullName} sub={`${o.email || ''} · ${o.phone || ''}`} right={o.status} />} /></section>}

    {tab==='lots' && <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><Card title="Créer un lot"><form onSubmit={(e)=>submit('lot',e)} className="space-y-3"><Select label="Copropriété" value={lotForm.coproprieteId} onChange={v=>setLotForm({...lotForm,coproprieteId:v})} options={copros.map(c=>[c.id,c.name])}/><Select label="Propriétaire" value={lotForm.ownerId} onChange={v=>setLotForm({...lotForm,ownerId:v})} options={[['','Non affecté'], ...owners.map(o=>[o.id,o.fullName])]}/><Input required label="Référence lot" value={lotForm.lotReference} onChange={v=>setLotForm({...lotForm,lotReference:v})}/><Input label="Type lot" value={lotForm.lotType} onChange={v=>setLotForm({...lotForm,lotType:v})}/><Input label="Étage" value={lotForm.floorLabel} onChange={v=>setLotForm({...lotForm,floorLabel:v})}/><Input type="number" label="Surface" value={lotForm.surface} onChange={v=>setLotForm({...lotForm,surface:Number(v)})}/><Input type="number" label="Quote-part" value={lotForm.quotePart} onChange={v=>setLotForm({...lotForm,quotePart:Number(v)})}/><Input type="number" label="Valeur lot" value={lotForm.lotValue} onChange={v=>setLotForm({...lotForm,lotValue:Number(v),currentValue:Number(v)})}/><Input type="number" label="Loyer estimé" value={lotForm.estimatedRent} onChange={v=>setLotForm({...lotForm,estimatedRent:Number(v)})}/><Input type="number" label="Charge mensuelle" value={lotForm.monthlyCharge} onChange={v=>setLotForm({...lotForm,monthlyCharge:Number(v)})}/><button className="btn-primary"><Plus size={16}/> Créer lot</button></form></Card><List items={lots} render={(l)=><Row key={l.id} title={`${l.lotReference} — ${l.coproprieteName}`} sub={`${l.ownerName || 'Non affecté'} · ${l.lotType} · ${l.surface || 0} m²`} right={`${money(l.monthlyCharge)}/mois`} />} /></section>}

    {tab==='charges' && <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><Card title="Créer une charge"><form onSubmit={(e)=>submit('charge',e)} className="space-y-3"><Select label="Copropriété" value={chargeForm.coproprieteId} onChange={v=>setChargeForm({...chargeForm,coproprieteId:v})} options={copros.map(c=>[c.id,c.name])}/><Input required label="Libellé" value={chargeForm.title} onChange={v=>setChargeForm({...chargeForm,title:v})}/><Select label="Type" value={chargeForm.chargeType} onChange={v=>setChargeForm({...chargeForm,chargeType:v})} options={[[ 'RECURRENT','Récurrente'],['EXCEPTIONAL','Exceptionnelle']]}/><Select label="Fréquence" value={chargeForm.frequency} onChange={v=>setChargeForm({...chargeForm,frequency:v})} options={[[ 'MONTHLY','Mensuelle'],['QUARTERLY','Trimestrielle'],['YEARLY','Annuelle'],['ONCE','Une fois']]}/><Input type="number" label="Montant" value={chargeForm.amount} onChange={v=>setChargeForm({...chargeForm,amount:Number(v)})}/><Input type="number" label="Jour échéance" value={chargeForm.dueDay} onChange={v=>setChargeForm({...chargeForm,dueDay:Number(v)})}/><button className="btn-primary"><Plus size={16}/> Ajouter charge</button></form></Card><List items={charges} render={(c)=><Row key={c.id} title={c.title} sub={`${c.chargeType} · ${c.frequency}`} right={money(c.amount)} />} /></section>}

    {tab==='funds' && <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><Card title="Générer appel de fonds"><form onSubmit={(e)=>submit('fund',e)} className="space-y-3"><Select label="Copropriété" value={fundForm.coproprieteId} onChange={v=>setFundForm({...fundForm,coproprieteId:v})} options={copros.map(c=>[c.id,c.name])}/><Input required label="Période" value={fundForm.periodLabel} onChange={v=>setFundForm({...fundForm,periodLabel:v})}/><Input type="date" label="Date limite" value={fundForm.dueDate} onChange={v=>setFundForm({...fundForm,dueDate:v})}/><button className="btn-primary"><FileText size={16}/> Générer</button></form></Card><div className="space-y-4">{funds.map(f=><Card key={f.id} title={`${f.periodLabel} — ${f.coproprieteName}`}><p className="font-black text-sankofa-green">{money(f.totalAmount)} · {f.status}</p><div className="mt-3 space-y-2">{(f.lines||[]).map((line:any)=><Row key={line.id} title={line.lotReference} sub={line.ownerName || 'Non affecté'} right={`${money(line.remainingAmount)} restant`} />)}</div></Card>)}</div></section>}

    {tab==='payments' && <List items={payments} render={(p)=><div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-black">{p.reference} · {money(p.amount)}</p><p className="text-sm text-slate-500">{p.coproprieteName} · {p.lotReference || ''} · {p.ownerName || ''} · {p.paymentMethod}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black">{p.status}</span>{p.canValidate && <button onClick={()=>validate(p.reference)} className="btn-primary">Valider</button>}</div></div></div>} />}
  </div>;
}

function Stat({ title, value }: { title: string; value: string }) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{title}</p><p className="mt-2 text-2xl font-black text-sankofa-navy">{value}</p></div>; }
function Card({ title, children }: any) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black text-sankofa-navy">{title}</h2>{children}</div>; }
function Input({ label, value, onChange, type='text', required=false }: any) { return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><input required={required} type={type} value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>; }
function Select({ label, value, onChange, options }: any) { return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><select value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold">{options.map(([v,l]: any)=><option key={v} value={v}>{l}</option>)}</select></label>; }
function List({ items, render }: any) { return <div className="space-y-3">{items.length ? items.map(render) : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center font-bold text-slate-500">Aucune donnée pour le moment.</div>}</div>; }
function Row({ title, sub, right }: any) { return <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"><div><p className="font-black">{title}</p><p className="text-sm text-slate-500">{sub}</p></div><p className="font-black text-sankofa-green">{right}</p></div>; }
