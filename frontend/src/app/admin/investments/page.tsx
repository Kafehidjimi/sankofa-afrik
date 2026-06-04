'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Pencil, Plus, ShieldCheck, XCircle } from 'lucide-react';
import {
  archiveInvestmentProject,
  createInvestmentProject,
  getInvestmentPayments,
  getInvestmentProjects,
  getInvestmentSubscriptions,
  money,
  projectTypeLabel,
  publishInvestmentProject,
  updateInvestmentProject,
  validateInvestmentPayment,
} from '@/features/investment/services/investmentService';
import {
  getPropertyCollectiveSubscriptions,
  validatePropertyCollectiveSubscription,
} from '@/features/investment/services/propertyCollectiveService';

const emptyForm = {
  id: '',
  propertyId: '',
  title: 'Nouveau projet investissement',
  description: '',
  projectType: 'FINANCIAL_INVESTMENT',
  location: 'Abidjan',
  city: 'Abidjan',
  status: 'OPEN',
  targetAmount: 100000000,
  minimumTicket: 1000000,
  totalParts: 100,
  availableParts: 100,
  sharePrice: 1000000,
  expectedRoi: 12,
  projectSurfaceHectares: 0,
  workNature: '',
  lotRewardRule: '',
  promisedLotCount: 0,
  promisedLotSurface: 0,
  estimatedDeliveryDelay: '24 mois',
  guaranteeTerms: '',
  coverImageUrl: '',
};

export default function AdminInvestmentsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [propertySubs, setPropertySubs] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState<any>(emptyForm);

  async function load() {
    setProjects(await getInvestmentProjects());
    setSubs(await getInvestmentSubscriptions());
    setPayments(await getInvestmentPayments());
    setPropertySubs(await getPropertyCollectiveSubscriptions());
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setForm(emptyForm);
  }

  function edit(project: any) {
    setForm({
      ...emptyForm,
      id: project.id,
      propertyId: project.propertyId || '',
      title: project.title || '',
      description: project.description || '',
      projectType: project.projectType || 'FINANCIAL_INVESTMENT',
      location: project.location || '',
      city: project.city || '',
      status: project.status || 'OPEN',
      targetAmount: Number(project.targetAmount || 0),
      minimumTicket: Number(project.minimumTicket || 0),
      totalParts: Number(project.totalParts || 0),
      availableParts: Number(project.availableParts || project.totalParts || 0),
      sharePrice: Number(project.sharePrice || 0),
      expectedRoi: Number(project.expectedRoi || 0),
      projectSurfaceHectares: Number(project.projectSurfaceHectares || 0),
      workNature: project.workNature || '',
      lotRewardRule: project.lotRewardRule || '',
      promisedLotCount: Number(project.promisedLotCount || 0),
      promisedLotSurface: Number(project.promisedLotSurface || 0),
      estimatedDeliveryDelay: project.estimatedDeliveryDelay || '',
      guaranteeTerms: project.guaranteeTerms || '',
      coverImageUrl: project.coverImageUrl || '',
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, propertyId: form.propertyId || null };
    delete payload.id;
    if (form.id) {
      await updateInvestmentProject(form.id, payload);
      setMessage('Projet modifié.');
    } else {
      await createInvestmentProject(payload);
      setMessage('Projet créé.');
    }
    reset();
    await load();
  }

  async function validate(ref: string) {
    await validateInvestmentPayment(ref);
    setMessage('Paiement investissement validé.');
    await load();
  }

  async function validateCollective(ref: string) {
    await validatePropertyCollectiveSubscription(ref);
    setMessage('Souscription marketplace validée.');
    await load();
  }

  async function archive(id: string) {
    await archiveInvestmentProject(id);
    setMessage('Projet archivé.');
    await load();
  }

  async function publish(id: string) {
    await publishInvestmentProject(id);
    setMessage('Projet publié.');
    await load();
  }

  const type = form.projectType;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Investissements V22</h1>
        <p className="text-sm text-slate-500">
          Les projets V22 sont des opportunités financières. Un bien éligible investissement est migré ici et n’est plus traité comme une vente directe.
        </p>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}

      <section className="grid gap-5 xl:grid-cols-[430px_1fr]">
        <form onSubmit={submit} className="space-y-3 rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="flex gap-2 text-lg font-black">
            <Plus /> {form.id ? 'Modifier opportunité' : 'Créer opportunité'}
          </h2>

          {form.propertyId && (
            <p className="rounded-xl bg-cyan-50 p-3 text-xs font-bold text-sankofa-blue">
              Projet rattaché au bien : {form.propertyId}
            </p>
          )}

          <Select label="Type projet" value={form.projectType} onChange={(v: any) => setForm({ ...form, projectType: v })}>
            <option value="FINANCIAL_INVESTMENT">Investissement financier</option>
            <option value="LAND_PREFINANCING">Préfinancement foncier</option>
            <option value="WORK_FOR_LOTS">Travaux contre lots</option>
          </Select>
          <Input label="Titre" value={form.title} onChange={(v: any) => setForm({ ...form, title: v })} />
          <Textarea label="Description" value={form.description} onChange={(v: any) => setForm({ ...form, description: v })} />
          <Input label="Localisation" value={form.location} onChange={(v: any) => setForm({ ...form, location: v })} />
          <Input label="Ville" value={form.city} onChange={(v: any) => setForm({ ...form, city: v })} />
          <Select label="Statut" value={form.status} onChange={(v: any) => setForm({ ...form, status: v })}>
            <option value="DRAFT">Brouillon</option>
            <option value="OPEN">Ouvert</option>
            <option value="EN_COLLECTE">En collecte</option>
            <option value="FINANCED">Financé</option>
            <option value="IN_PROGRESS">En cours</option>
            <option value="ARCHIVED">Archivé</option>
          </Select>

          {type === 'FINANCIAL_INVESTMENT' && (
            <>
              <Input label="Montant recherché" type="number" value={form.targetAmount} onChange={(v: any) => setForm({ ...form, targetAmount: Number(v) })} />
              <Input label="Nombre total de parts" type="number" value={form.totalParts} onChange={(v: any) => setForm({ ...form, totalParts: Number(v), availableParts: Number(v) })} />
              <Input label="Parts disponibles" type="number" value={form.availableParts} onChange={(v: any) => setForm({ ...form, availableParts: Number(v) })} />
              <Input label="Prix par part" type="number" value={form.sharePrice} onChange={(v: any) => setForm({ ...form, sharePrice: Number(v), minimumTicket: Number(v) })} />
              <Input label="ROI estimé %" type="number" value={form.expectedRoi} onChange={(v: any) => setForm({ ...form, expectedRoi: Number(v) })} />
            </>
          )}

          {type !== 'FINANCIAL_INVESTMENT' && (
            <>
              <Input label="Montant recherché / dotation" type="number" value={form.targetAmount} onChange={(v: any) => setForm({ ...form, targetAmount: Number(v) })} />
              <Input label="Ticket minimum" type="number" value={form.minimumTicket} onChange={(v: any) => setForm({ ...form, minimumTicket: Number(v) })} />
              <Input label="Superficie projet (ha)" type="number" value={form.projectSurfaceHectares} onChange={(v: any) => setForm({ ...form, projectSurfaceHectares: Number(v) })} />
              <Textarea label="Nature des travaux" value={form.workNature} onChange={(v: any) => setForm({ ...form, workNature: v })} />
              <Select label="Règle attribution lots" value={form.lotRewardRule} onChange={(v: any) => setForm({ ...form, lotRewardRule: v })}>
                <option value="FIXED_LOT">Lot fixe</option>
                <option value="HALF_LOT_PER_HECTARE">1/2 lot par hectare</option>
                <option value="ONE_LOT_PER_HECTARE">1 lot par hectare</option>
              </Select>
              <Input label="Lots promis" type="number" value={form.promisedLotCount} onChange={(v: any) => setForm({ ...form, promisedLotCount: Number(v) })} />
              <Input label="Surface lot promise (m²)" type="number" value={form.promisedLotSurface} onChange={(v: any) => setForm({ ...form, promisedLotSurface: Number(v) })} />
              <Input label="Délai estimé" value={form.estimatedDeliveryDelay} onChange={(v: any) => setForm({ ...form, estimatedDeliveryDelay: v })} />
            </>
          )}

          <div className="flex gap-2">
            <button className="btn-primary flex-1 justify-center">
              <CheckCircle2 size={18} /> {form.id ? 'Enregistrer' : 'Créer projet'}
            </button>
            {form.id && <button type="button" onClick={reset} className="rounded-xl border px-4 py-3 font-black">Annuler</button>}
          </div>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-black">Projets</h2>
          {projects.map((p) => (
            <div key={p.id} className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="flex justify-between gap-4">
                <div>
                  <p className="text-xs font-black text-slate-400">{p.reference} · {projectTypeLabel(p.projectType)}</p>
                  <h3 className="text-xl font-black">{p.title}</h3>
                  <p className="text-sm text-slate-500">{p.location} · {p.status}</p>
                  {p.propertyId && <p className="mt-1 text-xs font-bold text-sankofa-blue">Rattaché à un bien physique</p>}
                </div>
                <p className="font-black text-sankofa-green">{money(p.collectedAmount)} / {money(p.targetAmount)}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => edit(p)} className="rounded-xl border px-4 py-2 font-black text-sankofa-blue"><Pencil size={16} className="inline" /> Modifier</button>
                {p.status === 'ARCHIVED' ? (
                  <button onClick={() => publish(p.id)} className="rounded-xl bg-emerald-600 px-4 py-2 font-black text-white"><CheckCircle2 size={16} className="inline" /> Publier</button>
                ) : (
                  <button onClick={() => archive(p.id)} className="rounded-xl bg-slate-900 px-4 py-2 font-black text-white"><XCircle size={16} className="inline" /> Archiver</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card title="Souscriptions V22">{subs.map((s) => <Row key={s.id} title={`${s.reference} — ${s.investorName}`} sub={`${s.projectTitle} · ${projectTypeLabel(s.projectType)}`} right={`${money(s.amount)} · ${s.status}`} />)}</Card>
        <Card title="Paiements V22 à valider">
          {payments.map((p) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"><div><p className="font-black">{p.reference} — {money(p.amount)}</p><p className="text-sm text-slate-500">{p.investorName} · {p.projectTitle}</p></div>{p.canValidate ? <button onClick={() => validate(p.reference)} className="rounded-xl bg-sankofa-blue px-4 py-2 font-black text-white"><ShieldCheck size={16} className="inline" /> Valider</button> : <span className="font-black text-emerald-600">{p.status}</span>}</div>)}
        </Card>
      </section>

      <section>
        <Card title="Souscriptions marketplace par parts / collecte">
          {propertySubs.length ? propertySubs.map((s) => <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"><div><p className="font-black">{s.reference} — {s.subscriberName}</p><p className="text-sm text-slate-500">{s.propertyTitle} · {s.operationType} · {s.partsCount} parts · {Number(s.percentOfProject || 0).toFixed(4)}%</p></div><div className="flex items-center gap-3"><span className="font-black text-sankofa-green">{money(s.amount)} · {s.paymentStatus}</span>{s.paymentStatus !== 'VALIDATED' && <button onClick={() => validateCollective(s.reference)} className="rounded-xl bg-sankofa-blue px-4 py-2 font-black text-white"><ShieldCheck size={16} className="inline" /> Valider</button>}</div></div>) : <p className="rounded-xl bg-slate-50 p-4 text-sm font-bold text-slate-500">Aucune souscription marketplace.</p>}
        </Card>
      </section>
    </div>
  );
}

function Card({ title, children }: any) { return <div className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black">{title}</h2><div className="space-y-2">{children}</div></div>; }
function Row({ title, sub, right }: any) { return <div className="rounded-xl bg-slate-50 p-4"><p className="font-black">{title}</p><p className="text-sm text-slate-500">{sub}</p><p className="font-black text-sankofa-green">{right}</p></div>; }
function Input({ label, value, onChange, type = 'text' }: any) { return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold" /></label>; }
function Textarea({ label, value, onChange }: any) { return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><textarea value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold" rows={3} /></label>; }
function Select({ label, value, onChange, children }: any) { return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold">{children}</select></label>; }
