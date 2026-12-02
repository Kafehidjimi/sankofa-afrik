'use client';

import { useEffect, useState } from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { api, mediaUrl } from '@/lib/api';
import Link from "next/link";

export default function Page(){
 const [page,setPage]=useState<any>(null);
 useEffect(()=>{api.get('/cms/pages/comment-ca-marche').then(r=>setPage(r.data)).catch(()=>setPage(null));},[]);
 return <><PublicHeader/><main className="sankofa-page">
  <section className="relative overflow-hidden bg-sankofa-navy py-24 text-white">
   <div className="absolute inset-0 opacity-25 bg-cover bg-center" style={{backgroundImage:`url(${mediaUrl(page?.imageUrl) || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2000&auto=format&fit=crop'})`}} />
   <div className="full-shell relative z-10">
    <p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Sankofa Afrik</p>
    <h1 className="mt-4 max-w-4xl text-5xl font-black">{page?.title || "Comment ça marche ?"}</h1>
    <p className="mt-5 max-w-2xl text-lg font-bold text-white/80">{page?.subtitle || "Comprendre les parcours Sankofa étape par étape."}</p>
   </div>
  </section>
  <section className="full-shell py-16">
   <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
    <div className="rounded-3xl bg-white p-8 shadow-sm">
     <p className="whitespace-pre-line text-lg leading-8 text-slate-600">{page?.content || `Achat : choisir un bien, réserver, créer le dossier, affectation notaire, contrat, signature, paiement et acquisition.

Investissement : choisir un projet, souscrire des parts ou financer un projet, paiement, suivi et distribution.

Copropriété : lots, charges, appels de fonds, paiements, assemblées générales et documents.`}</p>
     
    </div>
    <aside className="rounded-3xl bg-[#f8fafc] p-6 shadow-sm">
     <h3 className="text-xl font-black text-sankofa-navy">Besoin d’aide ?</h3>
     <p className="mt-3 text-sm leading-6 text-slate-500">Un conseiller Sankofa peut vous accompagner dans votre projet immobilier.</p>
     <Link href="/contact" className="btn-primary mt-5 inline-flex">Nous contacter</Link>
    </aside>
   </div>
  </section>
 </main><Footer/></>
}