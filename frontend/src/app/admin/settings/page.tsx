'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Settings, Save, RefreshCw, Shield,
  Bell, Globe, CreditCard, Mail
} from 'lucide-react';
import { api } from '@/lib/api';

// ── Types ──────────────────────────────────────────────────
type AppSettings = {
  general: {
    siteName: string;
    siteUrl: string;
    supportEmail: string;
    supportPhone: string;
    maintenanceMode: boolean;
  };
  payments: {
    waveEnabled: boolean;
    orangeMoneyEnabled: boolean;
    mtnMoneyEnabled: boolean;
    moovMoneyEnabled: boolean;
    bankTransferEnabled: boolean;
    cashEnabled: boolean;
    defaultCurrency: string;
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    adminAlertEmail: string;
    newUserAlert: boolean;
    newPaymentAlert: boolean;
    kycAlert: boolean;
  };
  security: {
    kycRequired: boolean;
    emailVerificationRequired: boolean;
    maxLoginAttempts: number;
    sessionDurationHours: number;
  };
};

const defaultSettings: AppSettings = {
  general: {
    siteName: 'SANKOFA AFR\'K',
    siteUrl: 'https://sankofaafrik.com',
    supportEmail: 'Sankofaafrik@gmail.com',
    supportPhone: '+225 27 22 24 75 07',
    maintenanceMode: false,
  },
  payments: {
    waveEnabled: true,
    orangeMoneyEnabled: true,
    mtnMoneyEnabled: true,
    moovMoneyEnabled: true,
    bankTransferEnabled: true,
    cashEnabled: true,
    defaultCurrency: 'FCFA',
  },
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    adminAlertEmail: 'Sankofaafrik@gmail.com',
    newUserAlert: true,
    newPaymentAlert: true,
    kycAlert: true,
  },
  security: {
    kycRequired: true,
    emailVerificationRequired: false,
    maxLoginAttempts: 5,
    sessionDurationHours: 24,
  },
};

// ── Page principale ────────────────────────────────────────
export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');
  const [activeTab, setActiveTab] = useState<'general' | 'payments' | 'notifications' | 'security'>('general');

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/settings');
      const saved = (data || {}) as Partial<AppSettings>;
      setSettings({
        general:       { ...defaultSettings.general,       ...(saved.general || {}) },
        payments:      { ...defaultSettings.payments,      ...(saved.payments || {}) },
        notifications: { ...defaultSettings.notifications, ...(saved.notifications || {}) },
        security:      { ...defaultSettings.security,      ...(saved.security || {}) },
      });
    } catch (err: any) {
      setSettings(defaultSettings);
      notifyError(err?.response?.data?.message || 'Impossible de charger les paramètres enregistrés.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function save() {
    setSaving(true);
    try {
      await api.put('/admin/settings', settings);
      notify('Paramètres sauvegardés avec succès.');
    } catch (err: any) {
      notifyError(err?.response?.data?.message || "Les paramètres n'ont pas pu être enregistrés.");
    } finally {
      setSaving(false);
    }
  }

  const tabs = [
    { key: 'general',       label: '⚙️ Général',        icon: Globe    },
    { key: 'payments',      label: '💳 Paiements',       icon: CreditCard},
    { key: 'notifications', label: '🔔 Notifications',   icon: Bell     },
    { key: 'security',      label: '🔒 Sécurité',        icon: Shield   },
  ];

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Paramètres</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configurez les paramètres généraux de la plateforme.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-600 hover:bg-slate-50 transition">
            <RefreshCw size={16}/> Recharger
          </button>
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 disabled:opacity-60 transition">
            <Save size={16}/>
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Onglets ── */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`rounded-xl px-4 py-2 text-sm font-black transition ${
              activeTab === tab.key
                ? 'bg-sankofa-blue text-white'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        {/* ── Tab Général ── */}
        {activeTab === 'general' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <Globe size={18}/> Paramètres généraux
            </h2>
            <Field label="Nom du site">
              <input value={settings.general.siteName}
                onChange={e => setSettings({ ...settings, general: { ...settings.general, siteName: e.target.value } })}
                className="input"/>
            </Field>
            <Field label="URL du site">
              <input value={settings.general.siteUrl}
                onChange={e => setSettings({ ...settings, general: { ...settings.general, siteUrl: e.target.value } })}
                className="input"/>
            </Field>
            <Field label="Email de support">
              <input type="email" value={settings.general.supportEmail}
                onChange={e => setSettings({ ...settings, general: { ...settings.general, supportEmail: e.target.value } })}
                className="input"/>
            </Field>
            <Field label="Téléphone de support">
              <input value={settings.general.supportPhone}
                onChange={e => setSettings({ ...settings, general: { ...settings.general, supportPhone: e.target.value } })}
                className="input"/>
            </Field>
            <Toggle
              label="Mode maintenance"
              description="Désactive l'accès public au site"
              checked={settings.general.maintenanceMode}
              onChange={v => setSettings({ ...settings, general: { ...settings.general, maintenanceMode: v } })}
              danger
            />
          </div>
        )}

        {/* ── Tab Paiements ── */}
        {activeTab === 'payments' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <CreditCard size={18}/> Moyens de paiement
            </h2>
            <p className="text-sm text-slate-500">
              Activez ou désactivez les moyens de paiement disponibles pour les clients.
            </p>
            {[
              { key: 'waveEnabled',          label: 'Wave',             description: 'Mobile Money Wave'           },
              { key: 'orangeMoneyEnabled',   label: 'Orange Money',     description: 'Mobile Money Orange'         },
              { key: 'mtnMoneyEnabled',      label: 'MTN Money',        description: 'Mobile Money MTN'            },
              { key: 'moovMoneyEnabled',     label: 'Moov Money',       description: 'Mobile Money Moov'           },
              { key: 'bankTransferEnabled',  label: 'Virement bancaire',description: 'Virement via banque'         },
              { key: 'cashEnabled',          label: 'Cash',             description: 'Paiement en espèces'        },
            ].map(opt => (
              <Toggle
                key={opt.key}
                label={opt.label}
                description={opt.description}
                checked={(settings.payments as any)[opt.key]}
                onChange={v => setSettings({ ...settings, payments: { ...settings.payments, [opt.key]: v } })}
              />
            ))}
          </div>
        )}

        {/* ── Tab Notifications ── */}
        {activeTab === 'notifications' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <Bell size={18}/> Notifications
            </h2>
            <Toggle
              label="Notifications email"
              description="Envoyer des emails automatiques aux clients"
              checked={settings.notifications.emailNotifications}
              onChange={v => setSettings({ ...settings, notifications: { ...settings.notifications, emailNotifications: v } })}
            />
            <Toggle
              label="Notifications SMS"
              description="Envoyer des SMS aux clients"
              checked={settings.notifications.smsNotifications}
              onChange={v => setSettings({ ...settings, notifications: { ...settings.notifications, smsNotifications: v } })}
            />
            <Field label="Email alertes admin">
              <input type="email" value={settings.notifications.adminAlertEmail}
                onChange={e => setSettings({ ...settings, notifications: { ...settings.notifications, adminAlertEmail: e.target.value } })}
                className="input"/>
            </Field>
            <div className="space-y-3">
              <p className="text-sm font-black text-slate-600">Alertes admin</p>
              {[
                { key: 'newUserAlert',    label: 'Nouvel utilisateur inscrit' },
                { key: 'newPaymentAlert', label: 'Nouveau paiement reçu'      },
                { key: 'kycAlert',        label: 'Document KYC soumis'        },
              ].map(opt => (
                <Toggle
                  key={opt.key}
                  label={opt.label}
                  description=""
                  checked={(settings.notifications as any)[opt.key]}
                  onChange={v => setSettings({ ...settings, notifications: { ...settings.notifications, [opt.key]: v } })}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Tab Sécurité ── */}
        {activeTab === 'security' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <Shield size={18}/> Sécurité
            </h2>
            <Toggle
              label="KYC obligatoire"
              description="Les clients doivent valider leur identité avant toute transaction"
              checked={settings.security.kycRequired}
              onChange={v => setSettings({ ...settings, security: { ...settings.security, kycRequired: v } })}
            />
            <Toggle
              label="Vérification email obligatoire"
              description="Les clients doivent vérifier leur email à l'inscription"
              checked={settings.security.emailVerificationRequired}
              onChange={v => setSettings({ ...settings, security: { ...settings.security, emailVerificationRequired: v } })}
            />
            <Field label="Tentatives de connexion max">
              <input type="number" min={1} max={20}
                value={settings.security.maxLoginAttempts}
                onChange={e => setSettings({ ...settings, security: { ...settings.security, maxLoginAttempts: Number(e.target.value) } })}
                className="input"/>
            </Field>
            <Field label="Durée de session (heures)">
              <input type="number" min={1} max={168}
                value={settings.security.sessionDurationHours}
                onChange={e => setSettings({ ...settings, security: { ...settings.security, sessionDurationHours: Number(e.target.value) } })}
                className="input"/>
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Composants utilitaires ─────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Toggle({ label, description, checked, onChange, danger = false }: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
      <div>
        <p className={`font-black text-sm ${danger && checked ? 'text-red-700' : 'text-sankofa-navy'}`}>
          {label}
        </p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked
            ? danger ? 'bg-red-500' : 'bg-sankofa-green'
            : 'bg-slate-200'
        }`}>
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}/>
      </button>
    </div>
  );
}