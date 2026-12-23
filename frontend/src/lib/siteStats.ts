/**
 * Chiffres clés affichés sur l'accueil et sur « Qui sommes-nous ».
 * Ils se modifient dans l'admin : CMS → Accueil → Statistiques.
 * Les valeurs ci-dessous ne servent que si rien n'est encore enregistré dans le CMS.
 */
export const DEFAULT_STATS = [
  { value: '250+',     label: 'Biens disponibles',  icon: 'Building2' },
  { value: '1,5 Mds+', label: 'FCFA investis',      icon: 'HandCoins' },
  { value: '50+',      label: 'Investisseurs',      icon: 'Users' },
  { value: '3 ans',    label: "D'expérience",       icon: 'Award' },
  { value: '150 M+',   label: 'Revenus distribués', icon: 'BarChart3' },
];

export const DEFAULT_SOCIAL_PROOF = 'Plus de 50 investisseurs nous font déjà confiance';
