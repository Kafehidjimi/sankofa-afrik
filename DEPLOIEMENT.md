# Mettre SANKOFA AFR'K en ligne sur le VPS Hostinger

Ce guide installe le site avec **Docker** : la base de données, le backend et le site
tournent chacun dans une « boîte » prête à l'emploi. Nginx reçoit les visiteurs et
HTTPS (le cadenas) est fourni gratuitement par Let's Encrypt.

Domaine : **sankofaafrik.com** (les commandes sont déjà prêtes à copier-coller).

---

## 0. Avant de commencer

- Dans le panneau Hostinger → **Domaines → DNS**, crée (ou vérifie) deux enregistrements
  de type **A** qui pointent vers l'adresse IP de ton VPS :
  - `@` → IP du VPS
  - `www` → IP du VPS
- Connecte-toi au VPS depuis le terminal de ton PC :

```bash
ssh root@IP-DU-VPS
```

## 1. Installer les outils (une seule fois)

```bash
apt update && apt install -y git nginx certbot python3-certbot-nginx
curl -fsSL https://get.docker.com | sh
```

Si une ancienne version du site tourne déjà (Java, Node ou PM2 lancés à la main),
arrête-la d'abord pour libérer les ports 3000 et 8090 :

```bash
pm2 stop all 2>/dev/null; pkill -f quarkus-run.jar; pkill -f "next start"
```

## 2. Récupérer le code

```bash
cd /opt
git clone -b version-pc https://github.com/Kafehidjimi/sankofa-afrik.git
cd sankofa-afrik
```

## 3. Créer les mots de passe et les clés secrètes

```bash
bash deploy/generer-env.sh sankofaafrik.com contact@sankofaafrik.com
```

Remplace `contact@sankofaafrik.com` par l'email que tu veux utiliser pour te connecter en admin.
Le script affiche **ton mot de passe administrateur** : note-le dans un endroit sûr.
Le fichier `.env.prod` qu'il crée contient les secrets : ne l'envoie jamais sur GitHub
(il est déjà ignoré).

## 4. Lancer le site

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

La première fois, la construction prend 5 à 10 minutes. Pour vérifier :

```bash
docker compose -f docker-compose.prod.yml ps
curl http://127.0.0.1:8090/api/cms/public
```

## 5. Brancher le nom de domaine (Nginx + HTTPS)

```bash
cp deploy/nginx-sankofa.conf /etc/nginx/sites-available/sankofa
ln -sf /etc/nginx/sites-available/sankofa /etc/nginx/sites-enabled/sankofa
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
certbot --nginx -d sankofaafrik.com -d www.sankofaafrik.com
```

Ouvre `https://sankofaafrik.com` : le site est en ligne.

## 6. Se connecter en admin et ajouter les vrais biens

1. Va sur `https://sankofaafrik.com/login`, connecte-toi avec l'email et le mot de passe
   de l'étape 3.
2. Menu **Biens** → « Ajouter un bien » → remplis la fiche → « Créer le bien ».
3. Ajoute les photos et documents, coche **Publié** : le bien apparaît sur la Marketplace.

Les biens de démonstration sont archivés automatiquement : ils ne sont plus visibles
par les visiteurs, mais restent dans l'admin.

## Mettre à jour le site plus tard

```bash
cd /opt/sankofa-afrik
git pull
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

## Sauvegarder la base de données

```bash
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U sankofa sankofa > sauvegarde-$(date +%F).sql
```

## En cas de problème

```bash
docker compose -f docker-compose.prod.yml logs backend --tail 100
docker compose -f docker-compose.prod.yml logs frontend --tail 100
```

Copie le résultat et envoie-le à Claude.
