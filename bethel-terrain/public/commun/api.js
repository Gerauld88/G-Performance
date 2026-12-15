// Client API partagé : authentification, cache hors ligne et file d'envoi différé.
'use strict';
const API = (() => {
  const CLE_JETON = 'bt_jeton', CLE_USER = 'bt_utilisateur', CLE_FILE = 'bt_file_envoi', PREF_CACHE = 'bt_cache:';
  const lireLS = (k, defaut = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : defaut; } catch { return defaut; } };
  const ecrireLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } };
  const ecouteurs = new Set();

  class ErreurApi extends Error { constructor(statut, msg) { super(msg); this.statut = statut; } }

  const jeton = () => lireLS(CLE_JETON);
  const utilisateur = () => lireLS(CLE_USER);

  async function requete(methode, chemin, corps) {
    const entetes = { Accept: 'application/json' };
    if (corps !== undefined) entetes['Content-Type'] = 'application/json';
    const j = jeton();
    if (j) entetes.Authorization = 'Bearer ' + j;
    const r = await fetch(chemin, { method: methode, headers: entetes, body: corps !== undefined ? JSON.stringify(corps) : undefined });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && !chemin.endsWith('/connexion')) { deconnecterLocal(); location.href = '/?expire=1'; }
    if (!r.ok) throw new ErreurApi(r.status, data.erreur || 'Erreur ' + r.status);
    return data;
  }

  /** Lecture : réseau d'abord, puis dernière copie connue si le téléphone est hors ligne. */
  async function lire(chemin) {
    try {
      const data = await requete('GET', chemin);
      ecrireLS(PREF_CACHE + chemin, data);
      return data;
    } catch (e) {
      if (e instanceof ErreurApi) throw e;
      const copie = lireLS(PREF_CACHE + chemin);
      if (copie !== null) { copie.__horsLigne = true; return copie; }
      throw new ErreurApi(0, 'Pas de connexion et aucune donnée enregistrée sur le téléphone');
    }
  }

  /** Écriture : si le réseau ne répond pas, l'opération est gardée et renvoyée plus tard. */
  async function ecrire(methode, chemin, corps) {
    if (fileAttente().length) { ajouterFile(methode, chemin, corps); synchroniser(); return { ...corps, __enAttente: true }; }
    try { return await requete(methode, chemin, corps); }
    catch (e) {
      if (e instanceof ErreurApi) throw e;
      ajouterFile(methode, chemin, corps);
      return { ...corps, __enAttente: true };
    }
  }

  const fileAttente = () => lireLS(CLE_FILE, []);
  function ajouterFile(methode, chemin, corps) {
    const f = fileAttente(); f.push({ methode, chemin, corps, le: Date.now() }); ecrireLS(CLE_FILE, f); notifier();
  }

  let synchroEnCours = false;
  async function synchroniser() {
    if (synchroEnCours || !jeton()) return;
    synchroEnCours = true;
    try {
      let f = fileAttente();
      while (f.length) {
        const op = f[0];
        try { await requete(op.methode, op.chemin, op.corps); }
        catch (e) {
          if (!(e instanceof ErreurApi)) break;          // toujours hors ligne : on réessaiera
          console.warn('Opération rejetée par le serveur, ignorée', op, e.message);
        }
        f = fileAttente(); f.shift(); ecrireLS(CLE_FILE, f);
      }
    } finally { synchroEnCours = false; notifier(); }
  }
  function notifier() { const n = fileAttente().length; ecouteurs.forEach((fn) => fn(n)); }
  window.addEventListener('online', synchroniser);
  setInterval(synchroniser, 30000);

  function deconnecterLocal() { localStorage.removeItem(CLE_JETON); localStorage.removeItem(CLE_USER); }

  return {
    ErreurApi, jeton, utilisateur, lire, ecrire, synchroniser, fileAttente,
    surFile: (fn) => { ecouteurs.add(fn); fn(fileAttente().length); },
    get: (c) => requete('GET', c),
    async connexion(email, mot_de_passe) {
      const r = await requete('POST', '/api/connexion', { email, mot_de_passe });
      ecrireLS(CLE_JETON, r.jeton); ecrireLS(CLE_USER, r.utilisateur);
      return r.utilisateur;
    },
    async deconnexion() {
      try { await requete('POST', '/api/deconnexion', {}); } catch { /* hors ligne */ }
      deconnecterLocal();
      Object.keys(localStorage).filter((k) => k.startsWith(PREF_CACHE)).forEach((k) => localStorage.removeItem(k));
      location.href = '/';
    },
    exiger(role) {
      if (!jeton()) { location.href = '/'; return null; }
      const u = utilisateur();
      if (role && u?.role !== role) { location.href = u?.role === 'manager' ? '/dashboard/' : '/app/'; return null; }
      return u;
    },
    async telecharger(chemin) {
      const r = await fetch(chemin, { headers: { Authorization: 'Bearer ' + jeton() } });
      if (!r.ok) throw new ErreurApi(r.status, 'Export impossible');
      const nom = (r.headers.get('Content-Disposition') || '').match(/filename="(.+)"/)?.[1] || 'export.csv';
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await r.blob()), download: nom });
      document.body.append(a); a.click(); a.remove();
    },
  };
})();

// ── Petites aides communes à l'application et au tableau de bord
const U = {
  esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  heure: (iso) => iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '',
  date: (iso) => iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '',
  dateHeure: (iso) => iso ? new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '',
  jourLocal: (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  debutJour: (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; },
  duree(debut, fin) {
    const min = Math.max(0, Math.round(((fin ? new Date(fin) : new Date()) - new Date(debut)) / 60000));
    return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
  },
  depuis(iso) {
    if (!iso) return '—';
    const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return "à l'instant";
    if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
    if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
    return `le ${U.date(iso)}`;
  },
  argent: (n) => n ? new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' : '—',
  STATUTS: { prospect: 'Prospect', qualifie: 'Qualifié', proposition: 'Proposition', client: 'Client', perdu: 'Perdu' },
  TYPES: { visite: 'Visite', appel: 'Appel / téléprospection', email: 'E-mail', rdv: 'Rendez-vous', note: 'Note' },
  TYPES_COURTS: { visite: 'Visite', appel: 'Appel', email: 'E-mail', rdv: 'RDV', note: 'Note' },
  RESULTATS: { interesse: 'Intéressé', a_relancer: 'À relancer', devis: 'Devis demandé', signe: 'Signé', pas_interesse: 'Pas intéressé', injoignable: 'Injoignable' },
  uuid: () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  })),
  toast(msg, type = 'info') {
    let zone = document.getElementById('toasts');
    if (!zone) { zone = Object.assign(document.createElement('div'), { id: 'toasts' }); document.body.append(zone); }
    const t = Object.assign(document.createElement('div'), { className: `toast toast-${type}`, textContent: msg });
    zone.append(t);
    setTimeout(() => t.classList.add('sortie'), 3200);
    setTimeout(() => t.remove(), 3700);
  },
};
