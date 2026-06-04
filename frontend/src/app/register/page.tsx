'use client';

import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { register } from "@/features/auth/services/authService";

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await register(form);
      localStorage.setItem("sankofa_user", JSON.stringify(res.user));
      localStorage.setItem("sankofa_token", res.token);
      setMessage("Compte créé avec succès. Redirection vers KYC...");
      setTimeout(() => { window.location.href = "/kyc"; }, 900);
    } catch {
      setMessage("Impossible de créer le compte. Vérifiez les informations saisies.");
    }
  };

  return <main className="min-h-screen bg-sankofa-cream">
    <div className="grid min-h-screen lg:grid-cols-[1fr_520px]">
      <section className="hidden bg-cover bg-center lg:block" style={{backgroundImage:"linear-gradient(90deg,rgba(7,21,20,.82),rgba(7,21,20,.35)),url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1800&auto=format&fit=crop)"}}>
        <div className="flex h-full flex-col justify-between p-12 text-white">
          <Link href="/"><img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-16 w-auto"/></Link>
          <div className="max-w-xl"><h1 className="text-5xl font-black">Rejoignez SANKOFA AFRIK.</h1><p className="mt-4 text-white/80">Créez votre compte pour acheter, investir, devenir copropriétaire ou rejoindre une tontine immobilière.</p></div>
        </div>
      </section>
      <section className="grid place-items-center px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
          <UserPlus className="text-sankofa-gold" size={44}/>
          <h1 className="mt-4 text-3xl font-black text-sankofa-navy">Créer un compte</h1>
          <p className="mt-2 text-sm text-black/55">Votre espace immobilier sécurisé.</p>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <input className="input" placeholder="Prénom" value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})}/>
            <input className="input" placeholder="Nom" value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})}/>
            <input className="input md:col-span-2" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
            <input className="input" placeholder="Téléphone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/>
            <input className="input" type="password" placeholder="Mot de passe" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          </div>
          <button className="btn-primary mt-6 w-full">Créer mon compte</button>
          {message && <p className="mt-4 rounded-xl bg-sankofa-cream p-3 text-sm font-bold text-sankofa-green">{message}</p>}
          <p className="mt-5 text-center text-sm text-black/55">Déjà inscrit ? <Link className="font-black text-sankofa-green" href="/login">Connexion</Link></p>
        </form>
      </section>
    </div>
  </main>;
}
