'use client';

import { CheckCircle2, FileCheck2, ShieldCheck, UploadCloud, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import {
  getMyKycDocuments,
  uploadKycDocument,
  uploadKycFile,
} from '@/features/kyc/services/kycService';

type StoredUser = {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  kycStatus?: string;
};

type KycDoc = {
  id?: string;
  documentType: string;
  fileName?: string;
  fileUrl?: string;
  status: string;
  rejectionReason?: string | null;
};

const requiredGroups = [
  {
    code: 'IDENTITY',
    label: "Pièce d'identité",
    description: 'CNI, Passeport ou Permis',
    types: ['CNI', 'PASSPORT', 'DRIVER_LICENSE'],
  },
  {
    code: 'PROOF_OF_INCOME',
    label: 'Justificatif de revenus',
    description: 'Bulletin, attestation ou document de revenus',
    types: ['PROOF_OF_INCOME'],
  },
  {
    code: 'PROOF_OF_ADDRESS',
    label: 'Justificatif de domicile',
    description: 'Certificat de résidence / justificatif domicile',
    types: ['PROOF_OF_ADDRESS'],
  },
  {
    code: 'PHOTO',
    label: "Photo d'identité",
    description: 'Photo récente du client',
    types: ['PHOTO'],
  },
  {
    code: 'RIB',
    label: 'RIB / Mobile Money',
    description: 'Coordonnées de paiement',
    types: ['RIB'],
  },
];

export default function KycPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [form, setForm] = useState({ documentType: 'CNI', fileName: '', fileUrl: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [documents, setDocuments] = useState<KycDoc[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem('sankofa_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      setUser(parsed);
      getMyKycDocuments(parsed.email)
        .then((res) => setDocuments(res || []))
        .catch(() => setDocuments([]));
    }
  }, []);

  const checklist = useMemo(() => {
    return requiredGroups.map((group) => {
      const groupDocs = documents.filter((doc) => group.types.includes(doc.documentType));

      const validated = groupDocs.find((doc) => doc.status === 'VALIDATED' || doc.status === 'APPROVED');
      const pending = groupDocs.find((doc) => doc.status === 'PENDING');
      const complement = groupDocs.find((doc) => doc.status === 'COMPLEMENT_REQUESTED');
      const rejected = groupDocs.find((doc) => doc.status === 'REJECTED');
      const latest = validated || pending || complement || rejected || groupDocs[0];

      let status = 'NON_SOUMIS';
      if (validated) status = 'VALIDATED';
      else if (pending) status = 'PENDING';
      else if (complement) status = 'COMPLEMENT_REQUESTED';
      else if (rejected) status = 'REJECTED';

      return {
        ...group,
        status,
        document: latest,
      };
    });
  }, [documents]);

  const completedCount = checklist.filter((item) => item.status === 'VALIDATED').length;
  const completion = Math.round((completedCount / checklist.length) * 100);
  const missingItems = checklist.filter((item) => item.status !== 'VALIDATED');

  function statusLabel(status: string) {
    if (status === 'VALIDATED') return 'Validé';
    if (status === 'PENDING') return 'En attente';
    if (status === 'REJECTED') return 'Rejeté';
    if (status === 'COMPLEMENT_REQUESTED') return 'Complément demandé';
    return 'Non soumis';
  }

  function statusClass(status: string) {
    if (status === 'VALIDATED') return 'bg-emerald-50 text-emerald-700';
    if (status === 'PENDING') return 'bg-blue-50 text-blue-700';
    if (status === 'REJECTED') return 'bg-red-50 text-red-700';
    if (status === 'COMPLEMENT_REQUESTED') return 'bg-amber-50 text-amber-700';
    return 'bg-slate-100 text-slate-600';
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      setMessage('Connectez-vous d’abord pour envoyer un document KYC.');
      return;
    }

    if (!selectedFile) {
      setMessage('Veuillez sélectionner un fichier avant d’envoyer.');
      return;
    }

    const alreadyExists = documents.some(
      (doc) =>
        doc.documentType === form.documentType &&
        (doc.status === 'PENDING' || doc.status === 'VALIDATED' || doc.status === 'APPROVED')
    );

    if (alreadyExists) {
      setMessage('Un document de ce type est déjà en attente ou validé.');
      return;
    }

    try {
      const uploadedFile = await uploadKycFile(selectedFile);

      await uploadKycDocument({
        userId: user.id,
        documentType: form.documentType,
        fileName: uploadedFile.fileName,
        fileUrl: uploadedFile.fileUrl,
        mimeType: selectedFile.type,
        fileSize: uploadedFile.fileSize,
      });

      const updatedDocs = await getMyKycDocuments(user.email);
      setDocuments(updatedDocs || []);
      setMessage('Document KYC envoyé. Statut : en attente de validation.');
      setSelectedFile(null);
    } catch {
      setMessage('Erreur lors de l’envoi du document.');
    }
  };

  return (
    <ClientDashboardShell title="Mes documents">
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-8 flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sankofa-green text-white">
                <ShieldCheck size={28} />
              </span>
              <div>
                <h1 className="text-2xl font-black text-sankofa-navy">Vérification KYC</h1>
                <p className="text-sm text-slate-500">
                  Activez vos opérations d’achat, investissement, copropriété et Épargne Pierre.
                </p>
              </div>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <label className="block text-xs font-black text-sankofa-navy">
                Type de document
                <select
                  className="input mt-2"
                  value={form.documentType}
                  onChange={(e) => setForm({ ...form, documentType: e.target.value })}
                >
                  <option value="CNI">CNI</option>
                  <option value="PASSPORT">Passeport</option>
                  <option value="DRIVER_LICENSE">Permis</option>
                  <option value="PROOF_OF_INCOME">Justificatif de revenus</option>
                  <option value="PROOF_OF_ADDRESS">Certificat de résidence / domicile</option>
                  <option value="PHOTO">Photo identité</option>
                  <option value="RIB">RIB / Mobile Money</option>
                </select>
              </label>

              <label className="block text-xs font-black text-sankofa-navy">
                Fichier à envoyer
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="input mt-2"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setSelectedFile(file);
                    if (file) {
                      setForm({
                        ...form,
                        fileName: file.name,
                        fileUrl: `/uploads/kyc/${file.name}`,
                      });
                    }
                  }}
                />
              </label>

              {selectedFile && (
                <p className="text-sm text-slate-500">
                  Fichier sélectionné : <strong>{selectedFile.name}</strong>
                </p>
              )}

              <button className="btn-primary">
                <UploadCloud className="mr-2" size={18} />
                Envoyer le document
              </button>
            </form>

            {message && (
              <p
                className={`mt-5 rounded-xl p-4 text-sm font-bold ${
                  message.includes('Veuillez') || message.includes('déjà') || message.includes('Erreur')
                    ? 'bg-red-50 text-red-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {message}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-sankofa-navy">Mon dossier KYC</h2>
                <p className="text-sm text-slate-500">
                  {completedCount} / {checklist.length} documents obligatoires validés
                </p>
              </div>
              <span className={`rounded-full px-4 py-2 text-xs font-black ${completion === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {completion === 100 ? 'DOSSIER VALIDÉ' : 'DOSSIER INCOMPLET'}
              </span>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm font-bold">
                <span>Complétude</span>
                <span>{completion}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100">
                <div
                  className="h-3 rounded-full bg-sankofa-green"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3">Document requis</th>
                    <th className="py-3">Accepté</th>
                    <th className="py-3">Fichier</th>
                    <th className="py-3">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {checklist.map((item) => (
                    <tr key={item.code} className="border-b border-slate-100">
                      <td className="py-4 font-black text-sankofa-navy">{item.label}</td>
                      <td className="py-4 text-slate-500">{item.description}</td>
                      <td className="py-4 text-slate-600">
                        {item.document?.fileName || 'Aucun fichier soumis'}
                      </td>
                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(item.status)}`}>
                          {statusLabel(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>


          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {completion < 100 && (
              <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                <p className="font-black">Votre dossier KYC est incomplet.</p>
                <p className="mt-2 font-bold">Documents manquants ou non validés :</p>
                <ul className="mt-2 list-disc pl-5">
                  {missingItems.map((item) => (
                    <li key={item.code}>{item.label}</li>
                  ))}
                </ul>
              </div>
            )}

            {completion === 100 && (
              <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
                Dossier KYC validé. Vous pouvez désormais acheter, investir, rejoindre une copropriété ou l’Épargne Pierre.
              </div>
            )}
          <FileCheck2 className="text-sankofa-red" size={40} />
          <h2 className="mt-4 text-2xl font-black text-sankofa-navy">Documents envoyés</h2>

          <div className="mt-6 space-y-3">
            {documents.length === 0 && (
              <p className="text-sm text-slate-500">Aucun document envoyé pour le moment.</p>
            )}

            {documents.map((doc: KycDoc) => (
              <div key={doc.id || doc.fileName} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-black text-sankofa-navy">{doc.documentType}</p>
                <p className="text-sm text-slate-500">{doc.fileName}</p>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-black ${statusClass(doc.status)}`}>
                  {statusLabel(doc.status)}
                </span>
                {doc.rejectionReason && (
                  <p className="mt-2 text-xs font-bold text-sankofa-red">{doc.rejectionReason}</p>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </ClientDashboardShell>
  );
}
