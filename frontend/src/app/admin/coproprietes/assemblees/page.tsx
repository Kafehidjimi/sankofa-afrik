'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, FileText, Plus, Vote } from 'lucide-react';
import { getCoproprietes } from '@/features/copropriete/services/coproprieteService';
import { closeAssembly, createAssembly, createResolution, getAssemblies, getAssemblyResolutions } from '@/features/copropriete/services/assembleeService';

export default function AdminAssembleesPage() {
  const [assemblies, setAssemblies] = useState<any[]>([]);
  const [copros, setCopros] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [resolutions, setResolutions] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ coproprieteId: '', title: 'Assemblée Générale Ordinaire', assemblyType: 'ORDINARY', meetingDate: new Date().toISOString().slice(0,10), meetingTime: '10:00', location: 'Siège Sankofa Afrik', agenda: 'Validation budget; Travaux; Questions diverses', quorumRequired: 50 });
  const [resolution, setResolution] = useState({ title: '', description: '', resolutionOrder: 1 });

  async function load() { setAssemblies(await getAssemblies()); setCopros(await getCoproprietes()); }
  useEffect(() => { load(); }, []);
  async function selectAssembly(a: any) { setSelected(a); setResolutions(await getAssemblyResolutions(a.id)); }
  async function submit(e: React.FormEvent) { e.preventDefault(); await createAssembly(form); setMessage('Assemblée créée.'); await load(); }
  async function addResolution(e: React.FormEvent) { e.preventDefault(); if (!selected) return; await createResolution({ ...resolution, assemblyId: selected.id }); setResolution({ title: '', description: '', resolutionOrder: resolution.resolutionOrder + 1 }); setResolutions(await getAssemblyResolutions(selected.id)); }
  async function close(id: string) { await closeAssembly(id); setMessage('AG clôturée et PV généré.'); await load(); }

  return <div className="space-y-6"><div><h1 className="text-3xl font-black">Assemblées Générales</h1><p className="text-sm text-slate-500">Convocations, résolutions, quorum, votes et PV Sankofa.</p></div>{message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
  <section className="grid gap-5 xl:grid-cols-[420px_1fr]"><form onSubmit={submit} className="rounded-2xl border bg-white p-5 shadow-sm space-y-3"><h2 className="text-lg font-black flex gap-2"><Plus/> Créer une AG</h2><Select label="Copropriété" value={form.coproprieteId} onChange={(v:any)=>setForm({...form,coproprieteId:v})}><option value="">Sélectionner</option>{copros.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select><Input label="Titre" value={form.title} onChange={(v:any)=>setForm({...form,title:v})}/><Select label="Type" value={form.assemblyType} onChange={(v:any)=>setForm({...form,assemblyType:v})}><option value="ORDINARY">Ordinaire</option><option value="EXTRAORDINARY">Extraordinaire</option><option value="URGENT">Urgente</option></Select><Input label="Date" type="date" value={form.meetingDate} onChange={(v:any)=>setForm({...form,meetingDate:v})}/><Input label="Heure" value={form.meetingTime} onChange={(v:any)=>setForm({...form,meetingTime:v})}/><Input label="Lieu" value={form.location} onChange={(v:any)=>setForm({...form,location:v})}/><Textarea label="Ordre du jour" value={form.agenda} onChange={(v:any)=>setForm({...form,agenda:v})}/><button className="btn-primary w-full justify-center">Créer l’AG</button></form>
  <div className="space-y-4">{assemblies.map(a=><div key={a.id} className="rounded-2xl border bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black text-slate-400">{a.reference} · {a.coproprieteName}</p><h3 className="text-xl font-black">{a.title}</h3><p className="text-sm text-slate-500">{a.meetingDate} {a.meetingTime} · {a.location}</p></div><div className="flex gap-2"><button onClick={()=>selectAssembly(a)} className="rounded-xl border px-4 py-2 font-black"><Vote size={16} className="inline"/> Résolutions</button><button onClick={()=>close(a.id)} className="rounded-xl bg-sankofa-blue px-4 py-2 font-black text-white"><FileText size={16} className="inline"/> Clôturer/PV</button></div></div><p className="mt-2 text-sm font-bold">Statut : {a.status} · Quorum : {a.quorumReached ? 'atteint' : 'non atteint'}</p></div>)}</div></section>
  {selected && <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Résolutions — {selected.reference}</h2><form onSubmit={addResolution} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_120px]"><Input label="Résolution" value={resolution.title} onChange={(v:any)=>setResolution({...resolution,title:v})}/><Input label="Description" value={resolution.description} onChange={(v:any)=>setResolution({...resolution,description:v})}/><button className="btn-primary mt-7 justify-center">Ajouter</button></form><div className="mt-4 space-y-2">{resolutions.map(r=><div key={r.id} className="rounded-xl bg-slate-50 p-4"><p className="font-black">{r.resolutionOrder}. {r.title}</p><p className="text-sm text-slate-500">Pour {r.votesFor} · Contre {r.votesAgainst} · Abstention {r.votesAbstention}</p></div>)}</div></section>}
  </div>;
}
function Input({label,value,onChange,type='text'}:any){return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold"/></label>}
function Textarea({label,value,onChange}:any){return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><textarea value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold" rows={3}/></label>}
function Select({label,value,onChange,children}:any){return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><select value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-bold">{children}</select></label>}
