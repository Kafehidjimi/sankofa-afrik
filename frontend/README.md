# SANKOFA AFRI'K

Application web de gestion et de promotion immobilière de SANKOFA AFRI'K.

## 🛠️ Technologies utilisées

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- pnpm

### Backend
- Java
- Gradle
- Kotlin / Quarkus
- Docker

---

# 🚀 Installation et lancement du projet

## 1. Cloner le projet

```bash
git clone https://github.com/Dev-Team-CI/Sankofa_new_app.git 
```

## Modifications

- Hero 100% largeur écran.
- Suppression des bandes noires autour de l'image.
- Bleu Sankofa appliqué comme couleur principale.
- Rouge Sankofa appliqué sur CTA, liens actifs et accents.
- Logo officiel intégré dans le header.
- Watermark Sankofa dans le hero.
- Section statistiques et cartes harmonisées avec la charte.

## Lancement

```bash
docker compose up -d

cd backend
.\RUN-BACKEND-JDK24.ps1

cd frontend
pnpm install
pnpm approve-builds
pnpm dev
```

Variables :

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```


Sankofa_new_app/
│
├── backend/
│   ├── src/
│   ├── build.gradle
│   └── RUN-BACKEND-JDK24.ps1
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── next.config.ts
│
├── docker-compose.yml
└── README.md


## Écrans inclus

- Accueil
- Marketplace immobilière
- Détail bien
- Login
- Dashboard client
- Dashboard admin

## Compte

Admin
Email	admin@sankofa.local
Mot de passe	admin123

Client
Email          Angeemmanuel@gmail.com 
Mot de passe        Emma1234 