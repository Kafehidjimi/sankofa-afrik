import Link from "next/link";
import { Search } from "lucide-react";

export function PublicHeader(){
 const nav=[
  ['/','Accueil'],
  ['/qui-sommes-nous','Qui sommes-nous'],
  ['/services','Services'],
  ['/nos-projets','Nos projets'],
  ['/marketplace','Marketplace'],
  ['/comment-ca-marche','Comment ça marche'],
  ['/contact','Contact']
 ];
 return <header className="sankofa-header sticky top-0 z-50">
  <div className="full-shell flex h-[88px] items-center justify-between">
   <Link href="/" className="flex items-center">
    <img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-[54px] w-auto object-contain"/>
   </Link>
   <nav className="hidden items-center gap-7 text-[14px] font-black lg:flex">
    {nav.map(([h,l])=><Link key={l} href={h} className="nav-link">{l}</Link>)}
   </nav>
   <div className="flex items-center gap-4">
    <Search className="hidden text-white/85 md:block" size={23}/>
    <Link href="/login" className="rounded-lg border border-white/35 px-7 py-3 text-[14px] font-black text-white hover:border-sankofa-red">Se connecter</Link>
    <Link href="/register" className="hidden rounded-lg bg-sankofa-red px-7 py-3 text-[14px] font-black text-white md:inline-flex">Créer un compte</Link>
   </div>
  </div>
 </header>
}