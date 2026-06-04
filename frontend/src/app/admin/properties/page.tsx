'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, FileUp, ImagePlus, Pencil, Plus } from 'lucide-react';
import { createProperty, formatCurrency, getAdminProperties, updateProperty, uploadPropertyDocument, uploadPropertyPhoto } from '@/features/property/services/propertyService';
import type { OperationType, Property } from '@/features/property/entities/property';

type Field = { key: string; label: string; type?: 'text' | 'number' | 'boolean' };

type FormState = {
  id?: string; title: string; propertyType: string; operationType: OperationType; price: number; surface: number; city: string; district: string; address: string; description: string; mainImageUrl: string; videoUrl: string; dossierFees: number; notaryFees: number; advanceRate: number; condition: string; eligibleCopropriete: boolean; eligibleInvestissement: boolean; isPublished: boolean; isFeatured: boolean; details: Record<string, any>;
};

const propertyTypes = [
  ['LAND', 'Terrain'], ['AGRICULTURAL_LAND', 'Terrain agricole'], ['LOW_VILLA', 'Villa basse'], ['DUPLEX', 'Villa duplex'], ['VILLA', 'Villa'], ['APARTMENT', 'Appartement'], ['BUILDING', 'Immeuble'], ['RESIDENCE', 'Résidence / programme'], ['COMMERCIAL_SPACE', 'Local commercial'], ['OFFICE', 'Bureau'], ['WAREHOUSE', 'Entrepôt']
];

const fieldsByType: Record<string, Field[]> = {
  LAND: [
    { key: 'lotissement', label: 'Lotissement' }, { key: 'lotNumber', label: 'Numéro lot' }, { key: 'landTitle', label: 'Titre foncier / ACD' }, { key: 'isServiced', label: 'Viabilisé', type: 'boolean' }, { key: 'roadAccess', label: 'Accès route', type: 'boolean' }, { key: 'landUse', label: 'Usage prévu' }
  ],
  AGRICULTURAL_LAND: [
    { key: 'village', label: 'Village / zone' }, { key: 'cultureType', label: 'Usage agricole' }, { key: 'waterAccess', label: 'Accès eau', type: 'boolean' }, { key: 'roadAccess', label: 'Accès route', type: 'boolean' }, { key: 'landTitle', label: 'Document foncier' }
  ],
  LOW_VILLA: [
    { key: 'bedrooms', label: 'Chambres', type: 'number' }, { key: 'livingRooms', label: 'Salons', type: 'number' }, { key: 'bathrooms', label: 'Douches', type: 'number' }, { key: 'kitchen', label: 'Cuisine' }, { key: 'garage', label: 'Garage', type: 'boolean' }, { key: 'garden', label: 'Jardin', type: 'boolean' }, { key: 'builtArea', label: 'Surface bâtie', type: 'number' }
  ],
  DUPLEX: [
    { key: 'bedrooms', label: 'Chambres', type: 'number' }, { key: 'masterBedrooms', label: 'Chambres autonomes', type: 'number' }, { key: 'livingRooms', label: 'Salons', type: 'number' }, { key: 'bathrooms', label: 'Douches', type: 'number' }, { key: 'floors', label: 'Nombre niveaux', type: 'number' }, { key: 'garage', label: 'Garage', type: 'boolean' }, { key: 'balcony', label: 'Balcon / terrasse', type: 'boolean' }, { key: 'garden', label: 'Jardin', type: 'boolean' }
  ],
  VILLA: [
    { key: 'bedrooms', label: 'Chambres', type: 'number' }, { key: 'livingRooms', label: 'Salons', type: 'number' }, { key: 'bathrooms', label: 'Douches', type: 'number' }, { key: 'garage', label: 'Garage', type: 'boolean' }, { key: 'garden', label: 'Jardin', type: 'boolean' }, { key: 'pool', label: 'Piscine', type: 'boolean' }
  ],
  APARTMENT: [
    { key: 'bedrooms', label: 'Chambres', type: 'number' }, { key: 'livingRooms', label: 'Salon', type: 'number' }, { key: 'bathrooms', label: 'Douches', type: 'number' }, { key: 'floor', label: 'Étage', type: 'number' }, { key: 'residence', label: 'Résidence' }, { key: 'elevator', label: 'Ascenseur', type: 'boolean' }, { key: 'parking', label: 'Parking', type: 'boolean' }, { key: 'balcony', label: 'Balcon', type: 'boolean' }
  ],
  BUILDING: [
    { key: 'floors', label: 'Nombre étages', type: 'number' }, { key: 'apartments', label: 'Nombre appartements', type: 'number' }, { key: 'shops', label: 'Nombre magasins', type: 'number' }, { key: 'offices', label: 'Nombre bureaux', type: 'number' }, { key: 'parkingSpaces', label: 'Places parking', type: 'number' }, { key: 'estimatedRentalIncome', label: 'Revenus locatifs estimés', type: 'number' }
  ],
  RESIDENCE: [
    { key: 'totalLots', label: 'Nombre total de lots', type: 'number' }, { key: 'villas', label: 'Nombre villas', type: 'number' }, { key: 'apartments', label: 'Nombre appartements', type: 'number' }, { key: 'commonFacilities', label: 'Équipements communs' }, { key: 'deliveryDate', label: 'Livraison prévue' }
  ],
  COMMERCIAL_SPACE: [{ key: 'frontage', label: 'Façade' }, { key: 'activityType', label: 'Activité autorisée' }, { key: 'parking', label: 'Parking', type: 'boolean' }],
  OFFICE: [{ key: 'rooms', label: 'Bureaux / pièces', type: 'number' }, { key: 'floor', label: 'Étage', type: 'number' }, { key: 'elevator', label: 'Ascenseur', type: 'boolean' }, { key: 'parking', label: 'Parking', type: 'boolean' }],
  WAREHOUSE: [{ key: 'height', label: 'Hauteur sous plafond' }, { key: 'loadingDock', label: 'Quai chargement', type: 'boolean' }, { key: 'truckAccess', label: 'Accès camion', type: 'boolean' }]
};

const emptyForm: FormState = { title: '', propertyType: 'LAND', operationType: 'DIRECT_PURCHASE', price: 0, surface: 0, city: 'Abidjan', district: '', address: '', description: '', mainImageUrl: '', videoUrl: '', dossierFees: 100000, notaryFees: 0, advanceRate: 10, condition: 'NEW', eligibleCopropriete: false, eligibleInvestissement: false, isPublished: true, isFeatured: false, details: {} };

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const dynamicFields = useMemo(() => fieldsByType[form.propertyType] || [], [form.propertyType]);

  async function load() { setProperties(await getAdminProperties()); }
  useEffect(() => { load(); }, []);

  function edit(property: Property) {
    setForm({ ...emptyForm, id: property.id, title: property.title, propertyType: property.propertyType, operationType: property.operationType, price: property.price, surface: property.surface ?? 0, city: property.city ?? '', district: property.district ?? '', address: property.address ?? '', description: property.description ?? '', mainImageUrl: property.mainImageUrl ?? '', videoUrl: property.videoUrl ?? '', dossierFees: property.dossierFees ?? 100000, notaryFees: property.notaryFees ?? 0, advanceRate: property.advanceRate ?? 10, condition: property.condition ?? 'NEW', eligibleCopropriete: !!property.eligibleCopropriete, eligibleInvestissement: !!property.eligibleInvestissement, isPublished: property.isPublished, isFeatured: !!property.isFeatured, details: property.details ?? {} });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateDetail(key: string, value: any) { setForm((f) => ({ ...f, details: { ...f.details, [key]: value } })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setMessage('');
    try {
      const payload: any = { ...form, price: Number(form.price), surface: Number(form.surface || 0), dossierFees: Number(form.dossierFees || 0), notaryFees: Number(form.notaryFees || 0), advanceRate: Number(form.advanceRate || 0) };
      delete payload.id;
      if (form.id) await updateProperty(form.id, payload); else await createProperty(payload);
      setMessage(form.id ? 'Bien mis à jour.' : 'Bien créé. Vous pouvez maintenant charger les photos et documents.'); setForm(emptyForm); await load();
    } catch (error: any) { setMessage(error?.response?.data?.message || error?.response?.data || 'Enregistrement impossible.'); }
    finally { setLoading(false); }
  }

  async function upload(kind: 'photo' | 'document', file?: File | null) {
    if (!form.id || !file) return setMessage('Enregistrez ou sélectionnez d’abord un bien avant de charger un fichier.');
    setLoading(true); setMessage('');
    try { kind === 'photo' ? await uploadPropertyPhoto(form.id, file, { primary: !form.mainImageUrl }) : await uploadPropertyDocument(form.id, file, 'Document du bien'); setMessage(kind === 'photo' ? 'Photo chargée.' : 'Document chargé.'); await load(); }
    catch (error: any) { setMessage(error?.response?.data?.message || error?.response?.data || 'Upload impossible.'); }
    finally { setLoading(false); }
  }

  return <div className="space-y-6">
    <div className="flex items-center justify-between gap-4"><div><h1 className="text-3xl font-black text-sankofa-navy">Biens immobiliers dynamiques</h1><p className="text-sm text-slate-500">Le type du bien pilote les caractéristiques visibles. Photos/documents sont stockés localement pour l’instant.</p></div><button onClick={() => setForm(emptyForm)} className="btn-primary"><Plus size={18}/> Nouveau bien</button></div>
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-black">{form.id ? 'Modifier le bien' : 'Créer un bien'}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <label><span className="text-sm font-bold text-slate-600">Titre</span><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Type de bien</span><select value={form.propertyType} onChange={e=>setForm({...form,propertyType:e.target.value, details:{}})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold">{propertyTypes.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label><span className="text-sm font-bold text-slate-600">Opération commerciale</span><select value={form.operationType === 'INVESTMENT' ? 'DIRECT_PURCHASE' : form.operationType} onChange={e=>setForm({...form,operationType:e.target.value as OperationType})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="DIRECT_PURCHASE">Achat direct</option><option value="COOWNERSHIP">Copropriété</option><option value="TONTINE">Tontine</option><option value="MIXED">Mixte</option></select><p className="mt-1 text-xs font-bold text-slate-500">Investissement n’est plus une opération de vente directe : cochez “Éligible investissement” pour migrer le bien vers un projet V22.</p></label>
        <label><span className="text-sm font-bold text-slate-600">Prix du bien</span><input required type="number" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Surface</span><input type="number" value={form.surface} onChange={e=>setForm({...form,surface:Number(e.target.value)})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">État</span><select value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="NEW">Neuf</option><option value="OLD">Ancien</option><option value="UNDER_CONSTRUCTION">En construction</option><option value="OFF_PLAN">Sur plan</option></select></label>
        <label><span className="text-sm font-bold text-slate-600">Ville</span><input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Quartier</span><input value={form.district} onChange={e=>setForm({...form,district:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Adresse</span><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
      </div>

      <div className="mt-6 rounded-2xl bg-slate-50 p-5"><h3 className="font-black text-sankofa-navy">Caractéristiques spécifiques : {propertyTypes.find(([v])=>v===form.propertyType)?.[1]}</h3><div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{dynamicFields.map((f)=><label key={f.key} className="flex flex-col"><span className="text-sm font-bold text-slate-600">{f.label}</span>{f.type === 'boolean' ? <span className="mt-3 flex items-center gap-2 font-bold"><input type="checkbox" checked={!!form.details[f.key]} onChange={e=>updateDetail(f.key,e.target.checked)}/> Oui</span> : <input type={f.type || 'text'} value={form.details[f.key] ?? ''} onChange={e=>updateDetail(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/>}</label>)}</div></div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label><span className="text-sm font-bold text-slate-600">Frais dossier</span><input required type="number" value={form.dossierFees} onChange={e=>setForm({...form,dossierFees:Number(e.target.value)})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Frais notaire</span><input required type="number" value={form.notaryFees} onChange={e=>setForm({...form,notaryFees:Number(e.target.value)})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <label><span className="text-sm font-bold text-slate-600">Avance obligatoire (%)</span><input required type="number" value={form.advanceRate} onChange={e=>setForm({...form,advanceRate:Number(e.target.value)})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
        <div className="rounded-2xl bg-sankofa-cream p-4"><p className="text-sm text-slate-500">Paiement initial</p><p className="mt-2 text-lg font-black text-sankofa-green">{formatCurrency(Number(form.dossierFees||0)+Number(form.notaryFees||0)+Math.round(Number(form.price||0)*Number(form.advanceRate||0)/100))}</p></div>
      </div>

      <label className="mt-4 block"><span className="text-sm font-bold text-slate-600">Description</span><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"/></label>
      <div className="mt-5 flex flex-wrap items-center gap-4"><label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.eligibleCopropriete} onChange={e=>setForm({...form,eligibleCopropriete:e.target.checked})}/> Éligible copropriété</label><label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.eligibleInvestissement} onChange={e=>setForm({...form,eligibleInvestissement:e.target.checked})}/> Éligible investissement / migrer vers projet V22</label><label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.isPublished} onChange={e=>setForm({...form,isPublished:e.target.checked})}/> Publié</label><label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.isFeatured} onChange={e=>setForm({...form,isFeatured:e.target.checked})}/> Mis en avant</label><button disabled={loading} className="btn-primary"><CheckCircle2 size={18}/> Enregistrer</button></div>
      {form.id && <div className="mt-5 flex flex-wrap gap-3 rounded-2xl border border-dashed border-slate-300 p-4"><label className="cursor-pointer rounded-xl bg-slate-900 px-4 py-3 text-sm font-black text-white"><ImagePlus size={16} className="mr-2 inline"/> Charger photo<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>upload('photo', e.target.files?.[0])}/></label><label className="cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-black"><FileUp size={16} className="mr-2 inline"/> Charger document<input type="file" accept=".pdf,.doc,.docx,image/jpeg,image/png" className="hidden" onChange={e=>upload('document', e.target.files?.[0])}/></label><p className="text-sm text-slate-500">Formats photos : jpg, png, webp. Documents : pdf, doc, docx, jpg, png.</p></div>}
      {message && <p className="mt-4 rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
    </form>

    <div className="grid gap-4">{properties.map((property) => <div key={property.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-50 text-sankofa-blue"><Building2 size={22}/></div><div><p className="font-black">{property.title}</p><p className="text-sm text-slate-500">{property.propertyType} · {property.city}, {property.district} · {formatCurrency(property.price)}</p><p className="text-xs text-slate-400">Photos: {property.photos?.length ?? property.images?.length ?? 0} · Documents: {property.documents?.length ?? 0}</p></div></div><div className="text-sm text-slate-600"><b>Initial :</b> {formatCurrency(property.initialRequiredAmount ?? 0)} · <b>Avance :</b> {property.advanceRate ?? 10}%</div><button onClick={() => edit(property)} className="rounded-xl border border-slate-200 px-4 py-2 font-black text-sankofa-blue"><Pencil size={16} className="mr-2 inline"/> Modifier</button></div>)}</div>
  </div>;
}
