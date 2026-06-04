'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, FileText, LogOut, Search, ShieldCheck } from 'lucide-react';
import { clearSession, getStoredUser, isNotaryUser, type SankofaUser } from '@/lib/auth';
import { createNotaryAppointment, listMyNotaryDossiers, type NotaryAssignment } from '@/features/notary/services/notaryService';

function assignmentStatusLabel(status: string) {
  if (status === 'ASSIGNED') return 'Affecté';
  if (status === 'UNDER_REVIEW') return 'En revue';
  if (status === 'COMPLEMENT_REQUESTED') return 'Complément demandé';
  if (status === 'APPOINTMENT_SCHEDULED') return 'RDV planifié';
  if (status === 'SIGNED') return 'Signé';
  if (status === 'COMPLETED') return 'Terminé';
  if (status === 'CANCELLED') return 'Annulé';
  return status;
}

export default function NotaryDashboardPage() {
  const [user, setUser] = useState<SankofaUser | null>(null);
  const [dossiers, setDossiers] = useState<NotaryAssignment[]>([]);
  const [message, setMessage] = useState('');

  async function load(email: string) {
    const data = await listMyNotaryDossiers(email);
    setDossiers(data || []);
  }

  useEffect(() => {
    const current = getStoredUser();
    if (!current) {
      window.location.href = '/login';
      return;
    }
    if (!isNotaryUser(current)) {
      window.location.href = '/dashboard';
      return;
    }
    setUser(current);
    if (current.email) load(current.email).catch(() => setMessage('Impossible de charger vos dossiers.'));
  }, []);

  function logout() {
    clearSession();
    window.location.href = '/login';
  }

  //async function scheduleAppointment(assignmentId: string) {
    //const appointmentAt = prompt('Date et heure du rendez-vous au format YYYY-MM-DDTHH:mm, ex: 2026-06-02T10:30');

    const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
const [appointmentDate, setAppointmentDate] = useState('');
const [appointmentLocation, setAppointmentLocation] = useState('');



  return (
    <div className="space-y-6">

<div className="flex min-h-screen">


        <section className="flex-1 overflow-hidden">


          <div className="space-y-6 p-5 lg:p-8">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm text-slate-500">Dossiers affectés</p><p className="mt-2 text-3xl font-black">{dossiers.length}</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm text-slate-500">En revue</p><p className="mt-2 text-3xl font-black">{dossiers.filter(d => d.assignmentStatus === 'UNDER_REVIEW' || d.assignmentStatus === 'ASSIGNED').length}</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm text-slate-500">Signés</p><p className="mt-2 text-3xl font-black">{dossiers.filter(d => d.assignmentStatus === 'SIGNED' || d.assignmentStatus === 'COMPLETED').length}</p></div>
            </div>

            {message && <p className="rounded-xl bg-slate-50 p-4 text-sm font-bold text-sankofa-navy">{message}</p>}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-sankofa-navy">Dossiers clients affectés</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-slate-200 text-left text-slate-500"><th className="py-3">Client</th><th className="py-3">Bien</th><th className="py-3">Montant</th><th className="py-3">Statut</th><th className="py-3">Action</th></tr></thead>
                  <tbody>
                    {dossiers.map((d) => (
                      <tr key={d.id} className="border-b border-slate-100">
                        <td className="py-4 font-black">{d.clientName}<p className="text-xs font-normal text-slate-500">{d.clientEmail} • {d.clientPhone}</p></td>
                        <td className="py-4">{d.propertyTitle}</td>
                        <td className="py-4 font-bold">{Number(d.totalAmount).toLocaleString('fr-FR')} FCFA</td>
                        <td className="py-4"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">{assignmentStatusLabel(d.assignmentStatus)}</span></td>
                        <td className="py-4">
                                {['APPOINTMENT_SCHEDULED', 'SIGNED', 'COMPLETED'].includes(d.assignmentStatus) ? (
                                <span className="rounded-lg bg-blue-50 px-4 py-2 text-xs font-black text-blue-700">
                                    {assignmentStatusLabel(d.assignmentStatus)}
                                </span>
                                ) : (
                                <button
                                    onClick={() => setSelectedAssignmentId(d.id)}
                                    className="rounded-lg bg-sankofa-blue px-4 py-2 text-sm font-black text-white"
                                >
                                    RDV
                                </button>
                                )}
                            
                            </td>
                      </tr>
                    ))}
                    {dossiers.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">Aucun dossier affecté.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedAssignmentId && (
  <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="text-xl font-black text-sankofa-navy">
        Planifier un rendez-vous
      </h2>

      <label className="mt-4 block text-sm font-bold">
        Date et heure
        <input
          type="datetime-local"
          value={appointmentDate}
          onChange={(e) => setAppointmentDate(e.target.value)}
          className="input mt-2"
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Lieu
        <input
          value={appointmentLocation}
          onChange={(e) => setAppointmentLocation(e.target.value)}
          placeholder="Étude notariale, bureau Sankofa..."
          className="input mt-2"
        />
      </label>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() => setSelectedAssignmentId(null)}
          className="rounded-xl border px-4 py-2 font-black"
        >
          Annuler
        </button>

        <button
          onClick={() => {
            if (!appointmentDate) {
              alert('Veuillez choisir une date et une heure.');
              return;
            }

            createNotaryAppointment(
                    selectedAssignmentId,
                    appointmentDate,
                    appointmentLocation
                    )
                .then(() => {
                    setMessage('Rendez-vous planifié avec succès.');
                    setSelectedAssignmentId(null);
                    setAppointmentDate('');
                    setAppointmentLocation('');
                    if (user?.email) load(user.email);
                })
                .catch(() => setMessage('Impossible de planifier le rendez-vous.'));
                        }}
          className="rounded-xl bg-sankofa-blue px-4 py-2 font-black text-white"
        >
          Confirmer RDV
        </button>
      </div>
    </div>
  </div>
)}
          </div>
        </section>
      </div>
    </div>



  );
}
