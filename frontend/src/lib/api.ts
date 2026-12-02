import axios from 'axios';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8090/api';
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/** Adresse complète d'une image : les fichiers envoyés au serveur (/api/files/...) sont servis par le backend. */
export function mediaUrl(url?: string | null): string {
  if (!url) return '';
  return url.startsWith('/api/') || url.startsWith('/uploads/') ? `${API_ORIGIN}${url}` : url;
}

const TOKEN_KEY = 'sankofa_token';
const USER_KEY = 'sankofa_user';

function readToken(): string | null {
  if (typeof window === 'undefined') return null;
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

// Ajoute le jeton de connexion à chaque appel vers le backend.
api.interceptors.request.use((config) => {
  const token = readToken();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si le jeton est expiré ou invalide, on déconnecte proprement et on renvoie vers la connexion.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url || '';
    if (status === 401 && typeof window !== 'undefined' && readToken() && !url.includes('/auth/login')) {
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } catch { /* stockage indisponible */ }
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = `/login?expired=1&next=${encodeURIComponent(window.location.pathname)}`;
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Ouvre un fichier protégé (pièce KYC, contrat PDF…) dans un nouvel onglet.
 * Un simple lien <a href> n'envoie pas le jeton : on télécharge donc le fichier avec le jeton,
 * puis on l'affiche.
 */
export async function openProtectedFile(url: string) {
  const path = url.startsWith(API_BASE_URL) ? url.slice(API_BASE_URL.length)
    : url.startsWith(API_ORIGIN) ? url.slice(API_ORIGIN.length).replace(/^\/api/, '')
    : url.replace(/^\/api/, '');
  const popup = window.open('', '_blank');
  try {
    const { data } = await api.get(path, { responseType: 'blob', timeout: 60000 });
    const objectUrl = URL.createObjectURL(data as Blob);
    if (popup) popup.location.href = objectUrl; else window.location.href = objectUrl;
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch {
    popup?.close();
    alert("Impossible d'ouvrir ce fichier. Vérifiez que vous êtes bien connecté.");
  }
}
