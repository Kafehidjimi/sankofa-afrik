'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { getInvestmentProjects, money, projectTypeLabel } from '@/features/investment/services/investmentService';

const fallback=[
 {id:'demo-1',title:'Immeuble Sankofa Yopougon 19',projectType:'FINANCIAL_INVESTMENT',city:'Yopougon',collectedAmount:62999999,targetAmount:180000000,status:'OPEN'},
 {id:'demo-2',title:'Préfinancement Lotissement Lauzoua',projectType:'LAND_PREFINANCING',city:'Divo',collectedAmount:25000000,targetAmount:100000000,status:'OPEN'},
];
export default function ProjetsEnCoursPage(){
 const [items,setItems]=useState<any[]>([]);
 useEffect(()=>{getInvestmentProjects().then((d:any)=>setItems(d?.length?d:fallback)).catch(()=>setItems(fallback));},[]);
 return <><PublicHeader/><main className="sankofa-page"><section className="full-shell py-16"><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Projets en cours</p><h1 className="mt-3 text-5xl font-black text-sankofa-navy">Collectes et opportunités actives</h1><p className="mt-4 max-w-3xl text-slate-600">Ces projets proviennent directement du module Investissements V22 afin d’éviter la double saisie.</p><div className="mt-10 grid gap-6 md:grid-cols-2">{items.map((x:any)=><Project key={x.id} item={x}/>)}</div></section></main><Footer/></>
}
function Project({item}:any){const target=Number(item.targetAmount||0);const collected=Number(item.collectedAmount||0);const pct=target>0?Math.min(100,Math.round(collected*100/target)):0;return <article className="rounded-3xl border bg-white p-7 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.25em] text-sankofa-red">{projectTypeLabel(item.projectType || item.type || '')}</p><h2 className="mt-2 text-2xl font-black text-sankofa-navy">{item.title}</h2><p className="mt-1 text-sm text-slate-500">{item.city || item.location || 'Côte d’Ivoire'} · {item.status}</p></div><span className="rounded-full bg-sankofa-blue/10 px-4 py-2 text-sm font-black text-sankofa-blue">{pct}% financé</span></div><div className="mt-6"><div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sankofa-blue" style={{width:`${pct}%`}} /></div><div className="mt-3 flex justify-between text-sm font-black"><span>{money(collected)} collectés</span><span>{money(target)} objectif</span></div></div><Link href="/marketplace" className="btn-primary mt-6">Voir dans la marketplace</Link></article>}
