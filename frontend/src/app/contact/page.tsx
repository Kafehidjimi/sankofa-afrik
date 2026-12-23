'use client';

import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { sendCmsContact } from "@/features/cms/services/cmsService";
import { CONTACT } from "@/lib/contact";

export default function ContactPage(){
 const [form,setForm]=useState({fullName:'',email:'',phone:'',subject:'',message:''});
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 async function submit(e:React.FormEvent){
  e.preventDefault();
  if(!form.fullName.trim()||!form.email.trim()||!form.message.trim()){setError('Merci de remplir votre nom, votre email et votre message.');return;}
  setError('');
  try{
   await sendCmsContact(form);
   setMessage('Votre message a bien été envoyé à l’administration.');
   setForm({fullName:'',email:'',phone:'',subject:'',message:''});
  }catch(err:any){
   setMessage('');
   setError(err?.response?.data?.message||`Le message n'a pas pu être envoyé. Appelez-nous au ${CONTACT.phone}.`);
  }
 }
 return <><PublicHeader/><main className="sankofa-page">
  <section className="bg-sankofa-navy py-20 text-white"><div className="full-shell"><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Contact</p><h1 className="mt-4 text-5xl font-black">Parlez à un conseiller Sankofa</h1><p className="mt-4 max-w-2xl text-white/75">Acquisition, investissement, copropriété, Épargne Pierre ou partenariat.</p></div></section>
  <section className="full-shell grid gap-8 py-16 lg:grid-cols-[420px_1fr]">
   <div className="space-y-4">
    <Info icon={Phone} title="Téléphone" text={CONTACT.phone} href={CONTACT.phoneHref}/>
    <Info icon={MessageCircle} title="WhatsApp" text={CONTACT.whatsapp} href={CONTACT.whatsappHref}/>
    <Info icon={Mail} title="Email" text={CONTACT.email} href={CONTACT.emailHref}/>
    <Info icon={MapPin} title="Adresse" text={CONTACT.address}/>
   </div>
   <form onSubmit={submit} className="rounded-3xl bg-white p-8 shadow-sm">
    <h2 className="mb-5 text-2xl font-black text-sankofa-navy">Envoyer un message</h2>
    {message && <p className="mb-4 rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
    {error && <p className="mb-4 rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
    <div className="grid gap-4 md:grid-cols-2">
     <Input label="Nom complet" value={form.fullName} onChange={v=>setForm({...form,fullName:v})}/>
     <Input label="Email" value={form.email} onChange={v=>setForm({...form,email:v})}/>
     <Input label="Téléphone" value={form.phone} onChange={v=>setForm({...form,phone:v})}/>
     <Input label="Sujet" value={form.subject} onChange={v=>setForm({...form,subject:v})}/>
    </div>
    <label className="mt-4 block"><span className="text-sm font-bold text-slate-600">Message</span><textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} className="mt-2 h-36 w-full rounded-xl border border-slate-200 p-4 font-bold outline-none"/></label>
    <button className="btn-primary mt-5">Envoyer</button>
   </form>
  </section>
 </main><Footer/></>
}

function Info({icon:Icon,title,text,href}:any){return <div className="rounded-3xl bg-white p-6 shadow-sm"><Icon className="text-sankofa-blue"/><h3 className="mt-3 font-black text-sankofa-navy">{title}</h3>{href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="mt-2 block text-sm text-slate-500 hover:text-sankofa-blue">{text}</a> : <p className="mt-2 text-sm text-slate-500">{text}</p>}</div>}
function Input({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}){return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><input value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none"/></label>}