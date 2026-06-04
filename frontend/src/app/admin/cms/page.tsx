'use client';

import { useEffect, useState } from 'react';
import {
  createCmsFaq, createCmsService, createCmsSimple, createCmsSlider,
  deleteCmsFaq, deleteCmsService, deleteCmsSimple, deleteCmsSlider,
  getCmsContacts, getCmsFaq, getCmsList, getCmsPages, getCmsServices, getCmsSettings, getCmsSliders,
  saveCmsPage, saveCmsSetting, updateCmsFaq, updateCmsService, updateCmsSimple, updateCmsSlider
} from '@/features/cms/services/cmsService';

const tabs = ['Pages','Sliders','Services','Réalisations','FAQ','Témoignages','Partenaires','Equipe','Contacts','Paramètres'];

export default function AdminCmsPage(){
 const [tab,setTab]=useState('Pages');
 const [data,setData]=useState<any>({});
 const [message,setMessage]=useState('');
 const [editing,setEditing]=useState<any>(null);
 const [form,setForm]=useState<any>({});

 async function load(){
  const [pages,sliders,services,realizations,faq,testimonials,partners,team,contacts,settings]=await Promise.all([
   getCmsPages(),getCmsSliders(),getCmsServices(),getCmsList('realizations'),getCmsFaq(),getCmsList('testimonials'),getCmsList('partners'),getCmsList('team'),getCmsContacts(),getCmsSettings()
  ]);
  setData({pages,sliders,services,realizations,faq,testimonials,partners,team,contacts,settings});
 }
 useEffect(()=>{load().catch(()=>setMessage('Impossible de charger le CMS. Vérifiez que le backend est lancé.'));},[]);

 function reset(){setEditing(null);setForm({});}
 function edit(item:any){setEditing(item);setForm(item);}

 async function submitPage(e:React.FormEvent){e.preventDefault(); await saveCmsPage(form); setMessage('Page enregistrée.'); reset(); await load();}
 async function submitSlider(e:React.FormEvent){e.preventDefault(); editing?.id? await updateCmsSlider(editing.id, form): await createCmsSlider(form); setMessage('Slider enregistré.'); reset(); await load();}
 async function submitService(e:React.FormEvent){e.preventDefault(); editing?.id? await updateCmsService(editing.id, form): await createCmsService(form); setMessage('Service enregistré.'); reset(); await load();}
 async function submitFaq(e:React.FormEvent){e.preventDefault(); editing?.id? await updateCmsFaq(editing.id, form): await createCmsFaq(form); setMessage('FAQ enregistrée.'); reset(); await load();}
 async function submitSimple(type:'testimonials'|'partners'|'team'|'realizations', e:React.FormEvent){e.preventDefault(); editing?.id? await updateCmsSimple(type, editing.id, form): await createCmsSimple(type, form); setMessage('Contenu enregistré.'); reset(); await load();}
 async function submitSetting(e:React.FormEvent){e.preventDefault(); await saveCmsSetting(form.key, form.value); setMessage('Paramètre enregistré.'); reset(); await load();}

 return <div className="space-y-6">
  <div><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Administration</p><h1 className="text-3xl font-black">CMS Site</h1><p className="text-sm text-slate-500">Gestion du contenu public : accueil, pages, sliders, services, FAQ, équipe, partenaires et contact.</p></div>
  {message && <div className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</div>}
  <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-2 shadow-sm">{tabs.map(t=><button key={t} onClick={()=>{setTab(t);reset();}} className={`rounded-xl px-4 py-2 text-sm font-black ${tab===t?'bg-sankofa-blue text-white':'bg-slate-50'}`}>{t}</button>)}</div>

  {tab==='Pages' && <Section title="Pages CMS" form={<PageForm form={form} setForm={setForm} submit={submitPage} editing={editing}/>} list={<List items={data.pages||[]} title={(x:any)=>`${x.slug} — ${x.title}`} sub={(x:any)=>x.status} edit={edit}/>}/>}
  {tab==='Sliders' && <Section title="Hero Sliders" form={<SliderForm form={form} setForm={setForm} submit={submitSlider} editing={editing}/>} list={<List items={data.sliders||[]} title={(x:any)=>x.title} sub={(x:any)=>x.subtitle} edit={edit} del={async(id:string)=>{await deleteCmsSlider(id);await load();}}/>}/>}
  {tab==='Services' && <Section title="Services" form={<ServiceForm form={form} setForm={setForm} submit={submitService} editing={editing}/>} list={<List items={data.services||[]} title={(x:any)=>x.title} sub={(x:any)=>x.description} edit={edit} del={async(id:string)=>{await deleteCmsService(id);await load();}}/>}/>}
  {tab==='Réalisations' && <Section title="Réalisations / projets livrés" form={<SimpleForm form={form} setForm={setForm} submit={(e:any)=>submitSimple('realizations',e)} editing={editing}/>} list={<List items={data.realizations||[]} title={(x:any)=>x.name} sub={(x:any)=>`${x.title || ''} · ${x.description || ''}`} edit={edit} del={async(id:string)=>{await deleteCmsSimple('realizations',id);await load();}}/>}/>}
  {tab==='FAQ' && <Section title="FAQ" form={<FaqForm form={form} setForm={setForm} submit={submitFaq} editing={editing}/>} list={<List items={data.faq||[]} title={(x:any)=>x.question} sub={(x:any)=>x.category} edit={edit} del={async(id:string)=>{await deleteCmsFaq(id);await load();}}/>}/>}
  {tab==='Témoignages' && <Section title="Témoignages" form={<SimpleForm form={form} setForm={setForm} submit={(e:any)=>submitSimple('testimonials',e)} editing={editing}/>} list={<List items={data.testimonials||[]} title={(x:any)=>x.name} sub={(x:any)=>x.description} edit={edit} del={async(id:string)=>{await deleteCmsSimple('testimonials',id);await load();}}/>}/>}
  {tab==='Partenaires' && <Section title="Partenaires" form={<SimpleForm form={form} setForm={setForm} submit={(e:any)=>submitSimple('partners',e)} editing={editing}/>} list={<List items={data.partners||[]} title={(x:any)=>x.name} sub={(x:any)=>x.title} edit={edit} del={async(id:string)=>{await deleteCmsSimple('partners',id);await load();}}/>}/>}
  {tab==='Equipe' && <Section title="Equipe" form={<SimpleForm form={form} setForm={setForm} submit={(e:any)=>submitSimple('team',e)} editing={editing}/>} list={<List items={data.team||[]} title={(x:any)=>x.name} sub={(x:any)=>x.title} edit={edit} del={async(id:string)=>{await deleteCmsSimple('team',id);await load();}}/>}/>}
  {tab==='Contacts' && <Card title="Messages reçus"><List items={data.contacts||[]} title={(x:any)=>`${x.fullName} — ${x.subject}`} sub={(x:any)=>`${x.email} · ${x.message}`} /></Card>}
  {tab==='Paramètres' && <Section title="Paramètres site" form={<SettingForm form={form} setForm={setForm} submit={submitSetting}/>} list={<div className="space-y-2">{Object.entries(data.settings||{}).map(([k,v]:any)=><div key={k} className="flex justify-between rounded-xl bg-slate-50 p-3"><b>{k}</b><span>{v}</span><button onClick={()=>setForm({key:k,value:v})} className="font-black text-sankofa-blue">Modifier</button></div>)}</div>}/>}
 </div>
}

function Section({title,form,list}:any){return <div className="grid gap-6 lg:grid-cols-[420px_1fr]"><Card title={title}>{form}</Card><Card title="Liste">{list}</Card></div>}
function Card({title,children}:any){return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black">{title}</h2>{children}</div>}
function Field({label,value,onChange,type='text'}:any){return <label className="mb-3 block"><span className="text-sm font-bold text-slate-600">{label}</span><input type={type} value={value||''} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none"/></label>}
function Area({label,value,onChange}:any){return <label className="mb-3 block"><span className="text-sm font-bold text-slate-600">{label}</span><textarea value={value||''} onChange={e=>onChange(e.target.value)} className="mt-2 h-28 w-full rounded-xl border border-slate-200 p-4 font-bold outline-none"/></label>}
function Check({label,checked,onChange}:any){return <label className="mb-3 flex items-center gap-2 font-bold"><input type="checkbox" checked={!!checked} onChange={e=>onChange(e.target.checked)}/>{label}</label>}

function PageForm({form,setForm,submit,editing}:any){return <form onSubmit={submit}><Field label="Slug" value={form.slug} onChange={(v:any)=>setForm({...form,slug:v})}/><Field label="Titre" value={form.title} onChange={(v:any)=>setForm({...form,title:v})}/><Field label="Sous-titre" value={form.subtitle} onChange={(v:any)=>setForm({...form,subtitle:v})}/><Area label="Contenu" value={form.content} onChange={(v:any)=>setForm({...form,content:v})}/><Field label="Image URL" value={form.imageUrl} onChange={(v:any)=>setForm({...form,imageUrl:v})}/><Field label="SEO title" value={form.seoTitle} onChange={(v:any)=>setForm({...form,seoTitle:v})}/><Area label="SEO description" value={form.seoDescription} onChange={(v:any)=>setForm({...form,seoDescription:v})}/><button className="btn-primary w-full justify-center">{editing?'Modifier':'Enregistrer'}</button></form>}
function SliderForm({form,setForm,submit,editing}:any){return <form onSubmit={submit}><Field label="Titre" value={form.title} onChange={(v:any)=>setForm({...form,title:v})}/><Area label="Sous-titre" value={form.subtitle} onChange={(v:any)=>setForm({...form,subtitle:v})}/><Field label="Image URL" value={form.imageUrl} onChange={(v:any)=>setForm({...form,imageUrl:v})}/><Field label="CTA label" value={form.ctaLabel} onChange={(v:any)=>setForm({...form,ctaLabel:v})}/><Field label="CTA URL" value={form.ctaUrl} onChange={(v:any)=>setForm({...form,ctaUrl:v})}/><Field label="Ordre" type="number" value={form.displayOrder} onChange={(v:any)=>setForm({...form,displayOrder:Number(v)})}/><Check label="Actif" checked={form.active ?? true} onChange={(v:any)=>setForm({...form,active:v})}/><button className="btn-primary w-full justify-center">{editing?'Modifier':'Créer'}</button></form>}
function ServiceForm({form,setForm,submit,editing}:any){return <form onSubmit={submit}><Field label="Titre" value={form.title} onChange={(v:any)=>setForm({...form,title:v})}/><Area label="Description" value={form.description} onChange={(v:any)=>setForm({...form,description:v})}/><Field label="Icône" value={form.icon} onChange={(v:any)=>setForm({...form,icon:v})}/><Field label="Image URL" value={form.imageUrl} onChange={(v:any)=>setForm({...form,imageUrl:v})}/><Field label="Ordre" type="number" value={form.displayOrder} onChange={(v:any)=>setForm({...form,displayOrder:Number(v)})}/><Check label="Actif" checked={form.active ?? true} onChange={(v:any)=>setForm({...form,active:v})}/><button className="btn-primary w-full justify-center">{editing?'Modifier':'Créer'}</button></form>}
function FaqForm({form,setForm,submit,editing}:any){return <form onSubmit={submit}><Field label="Catégorie" value={form.category} onChange={(v:any)=>setForm({...form,category:v})}/><Area label="Question" value={form.question} onChange={(v:any)=>setForm({...form,question:v})}/><Area label="Réponse" value={form.answer} onChange={(v:any)=>setForm({...form,answer:v})}/><Field label="Ordre" type="number" value={form.displayOrder} onChange={(v:any)=>setForm({...form,displayOrder:Number(v)})}/><Check label="Actif" checked={form.active ?? true} onChange={(v:any)=>setForm({...form,active:v})}/><button className="btn-primary w-full justify-center">{editing?'Modifier':'Créer'}</button></form>}
function SimpleForm({form,setForm,submit,editing}:any){return <form onSubmit={submit}><Field label="Nom" value={form.name} onChange={(v:any)=>setForm({...form,name:v})}/><Field label="Titre / fonction" value={form.title} onChange={(v:any)=>setForm({...form,title:v})}/><Area label="Description" value={form.description} onChange={(v:any)=>setForm({...form,description:v})}/><Field label="Image URL" value={form.imageUrl} onChange={(v:any)=>setForm({...form,imageUrl:v})}/><Field label="Lien" value={form.linkUrl} onChange={(v:any)=>setForm({...form,linkUrl:v})}/><Field label="Ordre" type="number" value={form.displayOrder} onChange={(v:any)=>setForm({...form,displayOrder:Number(v)})}/><Check label="Actif" checked={form.active ?? true} onChange={(v:any)=>setForm({...form,active:v})}/><button className="btn-primary w-full justify-center">{editing?'Modifier':'Créer'}</button></form>}
function SettingForm({form,setForm,submit}:any){return <form onSubmit={submit}><Field label="Clé" value={form.key} onChange={(v:any)=>setForm({...form,key:v})}/><Area label="Valeur" value={form.value} onChange={(v:any)=>setForm({...form,value:v})}/><button className="btn-primary w-full justify-center">Enregistrer</button></form>}

function List({items,title,sub,edit,del}:any){return <div className="space-y-3">{items?.length?items.map((item:any)=><div key={item.id || item.key || title(item)} className="rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-black">{title(item)}</p>{sub&&<p className="mt-1 line-clamp-2 text-sm text-slate-500">{sub(item)}</p>}</div><div className="flex gap-2">{edit&&<button onClick={()=>edit(item)} className="rounded-xl border bg-white px-3 py-2 text-sm font-black">Modifier</button>}{del&&<button onClick={()=>del(item.id)} className="rounded-xl bg-red-50 px-3 py-2 text-sm font-black text-red-600">Supprimer</button>}</div></div></div>):<p className="rounded-xl border border-dashed p-6 text-center font-bold text-slate-400">Aucune donnée.</p>}</div>}