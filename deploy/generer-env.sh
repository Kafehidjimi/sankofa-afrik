#!/usr/bin/env bash
# Crée le fichier .env.prod avec des mots de passe et des clés générés au hasard.
# Usage : bash deploy/generer-env.sh ton-domaine.com ton-email-admin@domaine.com
set -euo pipefail
if [ $# -lt 2 ]; then
  echo "Usage : bash deploy/generer-env.sh ton-domaine.com email-admin@ton-domaine.com"
  exit 1
fi
DOMAIN="$1"
ADMIN_EMAIL="$2"
if [ -f .env.prod ]; then echo ".env.prod existe déjà : je ne l'écrase pas."; exit 1; fi
TMP=$(mktemp -d)
openssl genrsa -out "$TMP/rsa.pem" 2048 2>/dev/null
openssl pkcs8 -topk8 -nocrypt -in "$TMP/rsa.pem" -out "$TMP/private.pem"
openssl rsa -in "$TMP/rsa.pem" -pubout -out "$TMP/public.pem" 2>/dev/null
ADMIN_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)
{
  echo "DOMAIN=$DOMAIN"
  echo "DB_USERNAME=sankofa"
  echo "DB_PASSWORD=$(openssl rand -hex 24)"
  echo "SANKOFA_ADMIN_EMAIL=$ADMIN_EMAIL"
  echo "SANKOFA_ADMIN_PASSWORD=$ADMIN_PASSWORD"
  printf 'JWT_PRIVATE_KEY="%s"\n' "$(cat "$TMP/private.pem")"
  printf 'JWT_PUBLIC_KEY="%s"\n' "$(cat "$TMP/public.pem")"
} > .env.prod
chmod 600 .env.prod
rm -rf "$TMP"
echo "Fichier .env.prod créé."
echo "Ton mot de passe admin : $ADMIN_PASSWORD  (note-le dans un endroit sûr)"
