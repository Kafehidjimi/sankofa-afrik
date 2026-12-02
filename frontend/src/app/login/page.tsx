'use client';

import Link from "next/link";
import { Eye, Mail } from "lucide-react";
import { useState } from "react";
import { login } from "@/features/auth/services/authService";
import { redirectAfterLogin, saveSession } from "@/lib/auth";

export default function LoginPage() {
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await login(loginForm);
      saveSession(res.user, res.token);
      redirectAfterLogin(res.user);
    } catch (err: any) {
      if (!err?.response) {
        setMessage("Serveur indisponible : le backend ne répond pas. Vérifiez qu'il est bien démarré, puis réessayez.");
      } else {
        setMessage(err.response.data?.message || "Email ou mot de passe incorrect.");
      }
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-[1fr_440px]">

        {/* Colonne gauche — Image */}
        <section
          className="hidden bg-cover bg-center lg:block"
          style={{ backgroundImage: "linear-gradient(rgba(3,27,22,.65),rgba(3,27,22,.65)),url(https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1600&auto=format&fit=crop)" }}
        >
          <div className="flex h-full flex-col justify-between p-12 text-white">
            <Link href="/" className="flex items-center gap-3">
              <img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-16 w-auto"/>
            </Link>
            <div>
              <h1 className="text-5xl font-black">Construisez votre patrimoine immobilier.</h1>
              <p className="mt-4 max-w-lg text-white/75">
                Achat direct, investissement, copropriété et Épargne Pierre sécurisée.
              </p>
            </div>
          </div>
        </section>

        {/* Colonne droite — Formulaire connexion */}
        <section className="grid place-items-center px-6">
          <div className="w-full max-w-sm text-center">
            <img src="/brand/logo-mark.png" alt="Sankofa Afrik" className="mx-auto h-16 w-auto"/>
            <h1 className="mt-8 text-3xl font-black">Connexion</h1>
            <p className="mt-2 text-sm text-black/55">Bienvenue chez Sankofa Afrik</p>

            <form onSubmit={submitLogin} className="mt-8 space-y-4 text-left">
              <label className="text-xs font-bold">
                Email
                <input
                  className="input mt-2"
                  placeholder="Entrez votre email"
                  value={loginForm.email}
                  onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </label>

              <label className="text-xs font-bold">
                Mot de passe
                <div className="relative mt-2">
                  <input
                    className="input pr-10"
                    placeholder="Entrez votre mot de passe"
                    type="password"
                    value={loginForm.password}
                    onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                  />
                  <Eye className="absolute right-3 top-3 text-black/35" size={18}/>
                </div>
              </label>

              <div className="text-right text-xs font-bold text-sankofa-green">
                Mot de passe oublié ?
              </div>

              <button className="btn-primary w-full">
                Se connecter
              </button>

              {message && (
                <p className="rounded-xl bg-red-50 p-3 text-center text-xs font-bold text-red-700">
                  {message}
                </p>
              )}

              <div className="text-center text-xs text-black/45">ou</div>

              <button
                type="button"
                className="w-full rounded-xl border px-5 py-3 text-sm font-bold"
              >
                <Mail className="mr-2 inline" size={16}/>
                Se connecter avec Google
              </button>
            </form>

            <p className="mt-6 text-xs text-black/55">
              Pas encore de compte ?{" "}
              <Link href="/register" className="font-black text-sankofa-green">
                Créer un compte
              </Link>
            </p>
          </div>
        </section>

      </div>
    </main>
  );
}