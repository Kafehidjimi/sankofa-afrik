'use client';

import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import {
  listMyNotaryDossiers,
  listNotaryAppointmentsByAssignment,
  type NotaryAppointment,
} from '@/features/notary/services/notaryService';

export default function NotaryAppointmentsPage() {
  const [appointments, setAppointments] = useState<NotaryAppointment[]>([]);

  function appointmentStatusLabel(status: string) {
  if (status === 'SCHEDULED') return 'Planifié';
  if (status === 'COMPLETED') return 'Terminé';
  if (status === 'CANCELLED') return 'Annulé';
  return status;
}
  useEffect(() => {
    async function load() {
      const raw = localStorage.getItem('sankofa_user');
      if (!raw) return;

      const user = JSON.parse(raw);
      const dossiers = await listMyNotaryDossiers(user.email);

      const results = await Promise.all(
        dossiers.map((d) => listNotaryAppointmentsByAssignment(d.id))
      );

      setAppointments(results.flat());
    }

    load();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black text-sankofa-navy">Rendez-vous</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <CalendarDays className="text-sankofa-blue" size={28} />
          <h2 className="text-xl font-black">Planning des rendez-vous</h2>
        </div>

        {appointments.length === 0 ? (
          <p className="text-slate-500">Aucun rendez-vous planifié.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((rdv) => (
              <div key={rdv.id} className="rounded-xl border border-slate-200 p-4">
                <p className="font-black">{rdv.clientName}</p>
                <p className="text-sm text-slate-500">{rdv.propertyTitle}</p>
                <p className="mt-2 font-bold">{rdv.appointmentAt}</p>
                <p className="text-sm">{rdv.location}</p>
                <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                 {appointmentStatusLabel(rdv.status)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
