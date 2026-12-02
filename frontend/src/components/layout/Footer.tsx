import Link from 'next/link';

const navigation = [
  { label: 'Accueil', href: '/' },
  { label: 'Qui sommes-nous', href: '/qui-sommes-nous' },
  { label: 'Services', href: '/services' },
  { label: 'Nos projets', href: '/nos-projets' },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Contact', href: '/contact' },
];

const services = [
  'Aménagement foncier',
  'Vente de terrains',
  'Construction clé en main',
  'Architecture intérieure',
  'Import & Export',
];

export function Footer() {
  return (
    <footer className="bg-sankofa-black text-white">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Entreprise */}
          <div>
            <img
              src="/brand/logo-white.png"
              alt="SANKOFA AFRI'K"
              className="mb-5 h-14 w-auto object-contain"
            />

            <p className="max-w-sm text-sm leading-6 text-white/70">
              SANKOFA AFRI'K accompagne ses clients dans leurs projets
              immobiliers et leurs investissements.
            </p>

            <p className="mt-5 text-sm font-bold tracking-wide text-white">
              TRAVAIL – INTÉGRITÉ – RESPECT
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Navigation
            </h3>

            <ul className="space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Nos services
            </h3>

            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service} className="text-sm text-white/70">
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-sm font-black uppercase tracking-wider text-white">
              Contact
            </h3>

            <div className="space-y-4 text-sm text-white/70">
              <p>
                <span className="font-bold text-white">Adresse :</span>
                <br />
                2 Plateau Vallon, Immeuble Vanda,
                <br />
                Appartement 01
              </p>

              <p>
                <span className="font-bold text-white">Téléphone :</span>
                <br />
                +225 27 22 24 75 07
              </p>

              <p>
                <span className="font-bold text-white">WhatsApp :</span>
                <br />
                +225 07 49 78 14 85
              </p>

              <p>
                <span className="font-bold text-white">Email :</span>
                <br />
                <a
                  href="mailto:Sankofaafrik@gmail.com"
                  className="transition hover:text-white"
                >
                  Sankofaafrik@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Réseaux sociaux */}
        <div className="mt-10 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-5 text-sm">
              <span className="text-white/70">
                Facebook :{' '}
                <span className="font-bold text-white">Sankofa afrik</span>
              </span>

              <span className="text-white/70">
                TikTok :{' '}
                <span className="font-bold text-white">Sankofa afrik</span>
              </span>
            </div>

            <p className="text-sm text-white/50">
              © {new Date().getFullYear()} SANKOFA AFRI'K. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}