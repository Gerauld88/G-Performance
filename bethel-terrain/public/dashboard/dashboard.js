// BETHEL Terrain — tableau de bord du responsable commercial.
'use strict';
const moi = API.exiger('manager');
const $vue = document.getElementById('vue');
const e = U.esc;
const PALETTE = ['#CC6600', '#2A7B22', '#1F6FB2', '#6E4BB5', '#C0392B', '#0E8C8C', '#B8860B', '#D63384', '#5D6D7E', '#8E44AD'];
const COULEUR_STATUT = { prospect: '#1F6FB2', qualifie: '#6E4BB5', proposition: '#CC6600', client: '#2A7B22', perdu: '#8A939C' };

let equipe = [];                 // commerciaux (pour couleurs et filtre)
const couleur = (id) => PALETTE[Math.max(0, equipe.findIndex((c) => c.id === id)) % PALETTE.length];
const initiales = (nom) => (nom || '?').split(/\s+/).map((m) => m[0]).slice(0, 2).join('').toUpperCase();

// ───────────── Filtres ─────────────
const $periode = document.getElementById('periode'), $com = document.getElementById('commercial');
function periode() {
  const auj = U.debutJour(), j = 864e5;
  switch ($periode.value) {
    case 'jour': return [auj, new Date(+auj + j)];
    case 'hier': return [new Date(+auj - j), auj];
    case '30j': return [new Date(+auj - 29 * j), new Date(+auj + j)];
    case 'mois': return [new Date(auj.getFullYear(), auj.getMonth(), 1), new Date(+auj + j)];
    case 'perso': {
      const d1 = document.getElementById('d1').value, d2 = document.getElementById('d2').value;
      if (d1 && d2) return [new Date(d1 + 'T00:00'), new Date(+new Date(d2 + 'T00:00') + j)];
      return [new Date(+auj - 6 * j), new Date(+auj + j)];
    }
    default: return [new Date(+auj - 6 * j), new Date(+auj + j)];
  }
}
const qsPeriode = () => { const [d, f] = periode(); return `debut=${d.toISOString()}&fin=${f.toISOString()}&aujourdhui=${U.jourLocal()}${$com.value ? '&utilisateur_id=' + $com.value : ''}`; };
$periode.onchange = () => { document.getElementById('dates-perso').classList.toggle('cache', $periode.value !== 'perso'); rafraichir(); };
document.getElementById('d1').onchange = document.getElementById('d2').onchange = rafraichir;
$com.onchange = rafraichir;
document.getElementById('deco').onclick = () => API.deconnexion();

const $menuExp = document.getElementById('menu-export');
document.getElementById('btn-export').onclick = (ev) => { ev.stopPropagation(); $menuExp.classList.toggle('cache'); };
document.addEventListener('click', () => $menuExp.classList.add('cache'));
$menuExp.querySelectorAll('[data-exp]').forEach((b) => b.onclick = async () => {
  try { await API.telecharger(b.dataset.exp === 'activites' ? `/api/export/activites.csv?${qsPeriode()}` : '/api/export/entreprises.csv'); }
  catch (err) { U.toast(err.message, 'erreur'); }
});

async function chargerEquipe() {
  equipe = (await API.get('/api/utilisateurs')).filter((u) => u.role === 'commercial');
  const v = $com.value;
  $com.innerHTML = '<option value="">Tous les commerciaux</option>' + equipe.filter((c) => c.actif).map((c) => `<option value="${c.id}">${e(c.nom)}</option>`).join('');
  $com.value = v;
}

// ───────────── Routeur ─────────────
const VUES = { '': ['apercu', "Vue d'ensemble", apercu], carte: ['carte', 'Carte & itinéraires', vueCarte], activites: ['activites', 'Activités', vueActivites],
  entreprises: ['entreprises', 'Entreprises (CRM)', vueEntreprises], equipe: ['equipe', 'Équipe', vueEquipe] };
let cartes = [], minuteur = null, fileRendu = Promise.resolve();
// Les rendus sont exécutés l'un après l'autre pour ne jamais détruire une carte en cours de dessin.
function rafraichir(silencieux) { fileRendu = fileRendu.then(() => rendre(silencieux)); return fileRendu; }
async function rendre(silencieux) {
  const cle = location.hash.replace(/^#\/?/, '').split('?')[0];
  const [id, t, fn] = VUES[cle] || VUES[''];
  document.querySelectorAll('#menu a').forEach((a) => a.classList.toggle('actif', a.dataset.v === id));
  document.getElementById('titre').textContent = t;
  try {
    await fn(silencieux === true);
    document.getElementById('maj').textContent = 'Mis à jour à ' + U.heure(new Date().toISOString());
  } catch (err) { console.error(err); if (silencieux !== true) $vue.innerHTML = `<div class="carte vide">${e(err.message)}</div>`; }
}
addEventListener('hashchange', () => rafraichir());
function detruireCartes() { cartes.forEach((c) => c.remove()); cartes = []; }

function fondCarte(el, opts = {}) {
  const c = L.map(el, { scrollWheelZoom: true, ...opts }).setView([-4.2634, 15.2429], 12); // Brazzaville par défaut
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(c);
  cartes.push(c);
  return c;
}
function repere(coul, texte, live) {
  return L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
    html: `<div class="repere ${live ? 'repere-live' : ''}" style="background:${coul}"><span>${e(texte)}</span></div>` });
}
function popupActivite(a) {
  return `<b>${e(a.entreprise_nom || 'Sans entreprise')}</b><br>${e(a.utilisateur_nom)} · ${U.TYPES_COURTS[a.type]}<br>
    ${U.dateHeure(a.debut)}${a.fin ? ' → ' + U.heure(a.fin) + ` (${U.duree(a.debut, a.fin)})` : a.statut === 'en_cours' ? ' · <b style="color:#2A7B22">en cours</b>' : ''}
    ${a.personnes?.length ? '<br>Rencontré : ' + e(a.personnes.map((p) => p.nom + (p.fonction ? ` (${p.fonction})` : '')).join(', ')) : ''}
    ${a.resultat ? `<br>Résultat : <b>${U.RESULTATS[a.resultat]}</b>` : ''}${a.adresse ? '<br>📍 ' + e(a.adresse) : ''}
    <br><a href="#" data-ouvrir-activite="${a.id}">Voir la fiche</a>`;
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('[data-ouvrir-activite]'); if (a) { ev.preventDefault(); ouvrirActivite(a.dataset.ouvrirActivite); }
  const b = ev.target.closest('[data-ouvrir-entreprise]'); if (b) { ev.preventDefault(); ouvrirEntreprise(b.dataset.ouvrirEntreprise); }
});

// ───────────── Vue d'ensemble ─────────────
async function apercu(silencieux) {
  const [tdb, activites] = await Promise.all([API.get(`/api/tableau-de-bord?${qsPeriode()}`), API.get(`/api/activites?${qsPeriode()}`)]);
  const k = tdb.kpis;
  const filtreEq = tdb.equipe.filter((c) => !$com.value || c.id === $com.value);
  const maxVis = Math.max(1, ...filtreEq.map((c) => c.stats.visites));
  const html = `
    <div class="kpis">
      <div class="kpi vert"><span>Sur le terrain maintenant</span><b>${k.sur_le_terrain}</b><small>commercial(aux) en visite</small></div>
      <div class="kpi accent"><span>Visites</span><b>${k.visites}</b><small>${k.duree_moyenne_visite_min ? `durée moy. ${k.duree_moyenne_visite_min} min` : 'sur la période'}</small></div>
      <div class="kpi"><span>Appels &amp; e-mails</span><b>${k.appels}</b><small>téléprospection</small></div>
      <div class="kpi"><span>Rendez-vous</span><b>${k.rdv}</b><small>sur la période</small></div>
      <div class="kpi"><span>Nouveaux prospects</span><b>${k.nouvelles_entreprises}</b><small>entreprises créées</small></div>
      <div class="kpi"><span>Devis demandés</span><b>${k.devis}</b><small>sur la période</small></div>
      <div class="kpi vert"><span>Signatures</span><b>${k.signatures}</b><small>sur la période</small></div>
      <div class="kpi ${k.relances_en_retard ? 'alerte' : ''}"><span>Relances en retard</span><b>${k.relances_en_retard}</b><small>à traiter</small></div>
    </div>
    <div class="grille">
      <section class="carte"><div class="carte-titre"><h2>Où sont passés vos commerciaux</h2><a href="#/carte" class="petit">Carte détaillée →</a></div>
        <div id="carte-apercu" class="carte-map"></div></section>
      <section class="carte"><div class="carte-titre"><h2>En direct</h2><span class="tres-petit">actualisé toutes les 30 s</span></div>
        <div>${filtreEq.length ? filtreEq.map(blocDirect).join('') : '<div class="vide">Aucun commercial. Ajoutez-en dans « Équipe ».</div>'}</div></section>
    </div>
    <section class="carte"><div class="carte-titre"><h2>Performance de l'équipe</h2></div>
      <div class="table-defile"><table><thead><tr><th>Commercial</th><th>Zone</th><th class="num">Visites</th><th class="num">Appels / mails</th><th class="num">RDV</th>
        <th class="num">Devis</th><th class="num">Signatures</th><th class="num">Entreprises touchées</th><th>Dernière activité</th></tr></thead>
      <tbody>${filtreEq.map((c) => `<tr class="cliquable" data-com="${c.id}"><td><span class="pastille-com" style="background:${couleur(c.id)}"></span><b>${e(c.nom)}</b></td>
        <td class="discret">${e(c.zone || '—')}</td>
        <td class="num">${c.stats.visites}<span class="mini-barre" style="width:${Math.round(50 * c.stats.visites / maxVis)}px"></span></td>
        <td class="num">${c.stats.appels}</td><td class="num">${c.stats.rdv}</td><td class="num">${c.stats.devis}</td><td class="num"><b>${c.stats.signatures}</b></td>
        <td class="num">${c.stats.entreprises}</td><td class="discret">${U.depuis(c.derniere_activite)}</td></tr>`).join('')}</tbody></table></div></section>
    <div class="grille-3">
      <section class="carte"><div class="carte-titre"><h2>Pipeline</h2><span class="tres-petit">toutes les entreprises</span></div>
        ${barres(Object.entries(U.STATUTS).map(([s, l]) => [l, tdb.pipeline[s] || 0, COULEUR_STATUT[s], tdb.potentiel[s] ? U.argent(tdb.potentiel[s]) : '']))}</section>
      <section class="carte"><div class="carte-titre"><h2>Résultats des échanges</h2></div>
        ${barres(Object.entries(U.RESULTATS).map(([r, l]) => [l, tdb.resultats[r] || 0, ['signe', 'interesse'].includes(r) ? '#2A7B22' : ['devis', 'a_relancer'].includes(r) ? '#CC6600' : '#8A939C']))}</section>
      <section class="carte"><div class="carte-titre"><h2>Visites par ville</h2></div>
        ${tdb.villes.length ? barres(tdb.villes.map((v) => [v.ville, v.n, '#CC6600'])) : '<div class="vide">Aucune visite sur la période.</div>'}</section>
    </div>`;
  if (silencieux && document.getElementById('carte-apercu')) {
    // Rafraîchissement discret : on garde la carte et on remplace le reste.
    const carte = cartes[0]; const tmp = document.createElement('div'); tmp.innerHTML = html;
    const ancienne = document.getElementById('carte-apercu'); tmp.querySelector('#carte-apercu').replaceWith(ancienne);
    $vue.replaceChildren(...tmp.childNodes);
    dessinerActivites(carte, activites, tdb.equipe, false);
  } else {
    detruireCartes();
    $vue.innerHTML = html;
    const carte = fondCarte(document.getElementById('carte-apercu'));
    dessinerActivites(carte, activites, tdb.equipe, true);
  }
  $vue.querySelectorAll('[data-com]').forEach((tr) => tr.onclick = () => { $com.value = tr.dataset.com; location.hash = '#/carte'; });
}

function blocDirect(c) {
  const ec = c.en_cours, dp = c.derniere_position;
  return `<div class="direct-item"><span class="avatar" style="background:${couleur(c.id)}">${initiales(c.nom)}</span>
    <div style="flex:1;min-width:0"><div class="ligne-entre"><b>${e(c.nom)}</b>${ec ? '<span class="badge en-direct">En visite</span>' : ''}</div>
    ${ec ? `<div class="petit">Chez <a href="#" data-ouvrir-activite="${ec.id}"><b>${e(ec.entreprise_nom || 'entreprise')}</b></a> depuis ${U.heure(ec.debut)} (${U.duree(ec.debut)})</div>
            ${ec.adresse ? `<div class="tres-petit">📍 ${e(ec.adresse)}</div>` : ''}`
      : dp ? `<div class="petit discret">Dernier passage : ${e(dp.entreprise_nom || dp.adresse || 'position enregistrée')} · ${U.depuis(dp.debut)}</div>`
      : '<div class="petit discret">Aucune position enregistrée</div>'}
    <div class="tres-petit">${c.stats.visites} visite(s) · ${c.stats.appels} appel(s) sur la période</div></div></div>`;
}

function barres(lignes) {
  const max = Math.max(1, ...lignes.map((l) => l[1]));
  return lignes.map(([lib, n, coul, extra]) => `<div class="barre-h"><span>${e(lib)}</span>
    <span class="piste" title="${extra || ''}"><span class="remplissage" style="display:block;width:${(100 * n / max).toFixed(1)}%;background:${coul}"></span></span>
    <span class="num tabnum" style="text-align:right"><b>${n}</b></span></div>${extra ? `<div class="tres-petit" style="margin:-4px 0 4px 120px">${extra}</div>` : ''}`).join('');
}

let calques = [];
function dessinerActivites(carte, activites, eq, ajuster, opts = {}) {
  calques.forEach((c) => c.remove()); calques = [];
  const points = [];
  const geo = activites.filter((a) => a.lat != null);
  // Itinéraires : visites de chaque commercial, jour par jour, dans l'ordre chronologique.
  if (opts.itineraires !== false) {
    const groupes = {};
    for (const a of geo) (groupes[a.utilisateur_id + '|' + U.jourLocal(new Date(a.debut))] ||= []).push(a);
    for (const [cle, l] of Object.entries(groupes)) {
      if (l.length < 2) continue;
      l.sort((x, y) => x.debut.localeCompare(y.debut));
      calques.push(L.polyline(l.map((a) => [a.lat, a.lng]), { color: couleur(cle.split('|')[0]), weight: 3, opacity: .55, dashArray: '6 6' }).addTo(carte));
    }
  }
  for (const a of geo) {
    const live = a.statut === 'en_cours';
    const m = L.marker([a.lat, a.lng], { icon: repere(couleur(a.utilisateur_id), initiales(a.utilisateur_nom), live), zIndexOffset: live ? 1000 : 0 })
      .bindPopup(popupActivite(a)).addTo(carte);
    calques.push(m); points.push([a.lat, a.lng]);
  }
  if (opts.entreprises) {
    for (const x of opts.entreprises.filter((x) => x.lat != null)) {
      calques.push(L.marker([x.lat, x.lng], { icon: L.divIcon({ className: '', iconSize: [12, 12], html: `<div class="point-entreprise" style="background:${COULEUR_STATUT[x.statut]}"></div>` }) })
        .bindPopup(`<b>${e(x.nom)}</b><br>${U.STATUTS[x.statut]}${x.secteur ? ' · ' + e(x.secteur) : ''}<br>${e(x.adresse || '')}<br><a href="#" data-ouvrir-entreprise="${x.id}">Ouvrir la fiche</a>`).addTo(carte));
      points.push([x.lat, x.lng]);
    }
  }
  if (ajuster && points.length) carte.fitBounds(points, { padding: [40, 40], maxZoom: 16, animate: false });
}

// ───────────── Carte & itinéraires ─────────────
let optsCarte = { itineraires: true, entreprises: false };
async function vueCarte(silencieux) {
  const [activites, entreprises] = await Promise.all([API.get(`/api/activites?${qsPeriode()}`), optsCarte.entreprises ? API.get('/api/entreprises') : Promise.resolve(null)]);
  const visites = activites.filter((a) => a.lat != null).sort((x, y) => x.debut.localeCompare(y.debut));
  const journee = `${$com.value ? `<h2 style="margin-bottom:4px">${e(equipe.find((c) => c.id === $com.value)?.nom || '')}</h2>` : ''}
    ${visites.length ? visites.map((a) => `<div class="etape" data-lat="${a.lat}" data-lng="${a.lng}" data-id="${a.id}"><span class="h">${U.date(a.debut)}<br>${U.heure(a.debut)}</span>
      <span><b>${e(a.entreprise_nom || 'Sans entreprise')}</b>${a.statut === 'en_cours' ? ' <span class="badge en-direct">En cours</span>' : ''}<br>
      <span class="petit discret"><span class="pastille-com" style="background:${couleur(a.utilisateur_id)}"></span>${e(a.utilisateur_nom)} · ${U.TYPES_COURTS[a.type]}${a.fin ? ' · ' + U.duree(a.debut, a.fin) : ''}</span>
      ${a.adresse ? `<br><span class="tres-petit">📍 ${e(a.adresse)}</span>` : ''}</span></div>`).join('') : '<div class="vide">Aucun passage géolocalisé sur la période.</div>'}`;

  if (silencieux && cartes[0] && document.getElementById('carte-grande')) {
    document.getElementById('journee').innerHTML = journee;
  } else {
    detruireCartes();
    $vue.innerHTML = `
      <div class="ligne-entre" style="flex-wrap:wrap">
        <div class="legende">${equipe.filter((c) => c.actif).map((c) => `<span class="badge" style="background:${couleur(c.id)}22;color:${couleur(c.id)}">${e(c.nom)}</span>`).join('')}</div>
        <div class="legende">
          <label><input type="checkbox" id="opt-itin" ${optsCarte.itineraires ? 'checked' : ''}> Itinéraires</label>
          <label><input type="checkbox" id="opt-ent" ${optsCarte.entreprises ? 'checked' : ''}> Toutes les entreprises du CRM</label>
        </div>
      </div>
      <div class="grille">
        <div id="carte-grande" class="carte-map carte-pleine"></div>
        <section class="carte"><div class="carte-titre"><h2>Passages (${visites.length})</h2><span class="tres-petit">cliquez pour localiser</span></div>
          <div class="journee" id="journee">${journee}</div></section>
      </div>
      ${optsCarte.entreprises ? `<div class="legende">${Object.entries(U.STATUTS).map(([s, l]) => `<span class="badge st-${s}">${l}</span>`).join('')}</div>` : ''}`;
    fondCarte(document.getElementById('carte-grande'));
    document.getElementById('opt-itin').onchange = (ev) => { optsCarte.itineraires = ev.target.checked; rafraichir(); };
    document.getElementById('opt-ent').onchange = (ev) => { optsCarte.entreprises = ev.target.checked; rafraichir(); };
  }
  const carte = cartes[0];
  dessinerActivites(carte, activites, equipe, !silencieux, { itineraires: optsCarte.itineraires, entreprises: entreprises });
  document.getElementById('journee').onclick = (ev) => {
    const et = ev.target.closest('.etape'); if (!et) return;
    carte.setView([+et.dataset.lat, +et.dataset.lng], 17);
    calques.find((c) => c.getLatLng && c.getLatLng().lat === +et.dataset.lat && c.getLatLng().lng === +et.dataset.lng && c.getPopup())?.openPopup();
  };
}

// ───────────── Activités ─────────────
let filtreType = '';
async function vueActivites(silencieux) {
  if (silencieux) return;
  detruireCartes();
  const activites = await API.get(`/api/activites?${qsPeriode()}${filtreType ? '&type=' + filtreType : ''}`);
  $vue.innerHTML = `
    <div class="ligne-entre" style="flex-wrap:wrap">
      <div class="puces">${[['', 'Toutes'], ...Object.entries(U.TYPES_COURTS)].map(([k, v]) => `<button class="puce" data-t="${k}" aria-pressed="${filtreType === k}">${v}</button>`).join('')}</div>
      <input id="q" type="search" placeholder="Filtrer (entreprise, personne, notes…)" style="max-width:320px">
    </div>
    <section class="carte" style="padding:6px 8px"><div class="table-defile"><table>
      <thead><tr><th>Date</th><th>Commercial</th><th>Type</th><th>Entreprise</th><th>Personnes</th><th>Objet</th><th>Résultat</th><th>Relance</th></tr></thead>
      <tbody id="corps"></tbody></table></div></section>`;
  const afficher = () => {
    const q = document.getElementById('q').value.trim().toLowerCase();
    const l = activites.filter((a) => !q || JSON.stringify([a.entreprise_nom, a.personnes, a.notes, a.objet, a.utilisateur_nom]).toLowerCase().includes(q));
    document.getElementById('corps').innerHTML = l.length ? l.map((a) => `<tr class="cliquable" data-id="${a.id}">
      <td class="tabnum" style="white-space:nowrap">${U.dateHeure(a.debut)}${a.type === 'visite' && a.fin ? `<br><span class="tres-petit">${U.duree(a.debut, a.fin)}</span>` : ''}</td>
      <td><span class="pastille-com" style="background:${couleur(a.utilisateur_id)}"></span>${e(a.utilisateur_nom)}</td>
      <td>${U.TYPES_COURTS[a.type]}${a.lat != null ? ' 📍' : ''}${a.statut === 'en_cours' ? ' <span class="badge en-direct">En cours</span>' : ''}</td>
      <td><b>${e(a.entreprise_nom || '—')}</b>${a.entreprise_statut ? `<br><span class="badge st-${a.entreprise_statut}">${U.STATUTS[a.entreprise_statut]}</span>` : ''}</td>
      <td class="petit">${e(a.personnes.map((p) => p.nom + (p.fonction ? ` (${p.fonction})` : '')).join(', ') || '—')}</td>
      <td class="petit">${e(a.objet || '—')}</td>
      <td>${a.resultat ? `<span class="badge rs-${a.resultat}">${U.RESULTATS[a.resultat]}</span>` : '—'}</td>
      <td class="petit">${a.date_relance ? (a.relance_faite ? '✔ ' : '') + U.date(a.date_relance + 'T12:00') : '—'}</td></tr>`).join('')
      : '<tr><td colspan="8" class="vide">Aucune activité sur la période.</td></tr>';
  };
  document.getElementById('q').oninput = afficher;
  document.getElementById('corps').onclick = (ev) => { const tr = ev.target.closest('tr[data-id]'); if (tr) ouvrirActivite(tr.dataset.id); };
  $vue.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { filtreType = b.dataset.t; vueActivites(); });
  afficher();
}

// ───────────── Entreprises ─────────────
let filtreStatut = '';
async function vueEntreprises(silencieux) {
  if (silencieux) return;
  detruireCartes();
  const liste = await API.get('/api/entreprises');
  $vue.innerHTML = `
    <div class="ligne-entre" style="flex-wrap:wrap">
      <div class="puces">${[['', `Toutes (${liste.length})`], ...Object.entries(U.STATUTS).map(([k, v]) => [k, `${v} (${liste.filter((x) => x.statut === k).length})`])]
        .map(([k, v]) => `<button class="puce" data-s="${k}" aria-pressed="${filtreStatut === k}">${v}</button>`).join('')}</div>
      <input id="q" type="search" placeholder="Rechercher (nom, ville, secteur…)" style="max-width:320px">
    </div>
    <section class="carte" style="padding:6px 8px"><div class="table-defile"><table>
      <thead><tr><th>Entreprise</th><th>Secteur</th><th>Ville</th><th>Statut</th><th class="num">Potentiel</th><th>Responsable</th><th class="num">Activités</th><th>Dernière activité</th><th>GPS</th></tr></thead>
      <tbody id="corps"></tbody></table></div></section>`;
  const afficher = () => {
    const q = document.getElementById('q').value.trim().toLowerCase();
    const l = liste.filter((x) => (!filtreStatut || x.statut === filtreStatut) && (!$com.value || x.responsable_id === $com.value) &&
      (!q || [x.nom, x.ville, x.secteur, x.adresse].some((v) => v && v.toLowerCase().includes(q))));
    document.getElementById('corps').innerHTML = l.length ? l.map((x) => `<tr class="cliquable" data-id="${x.id}"><td><b>${e(x.nom)}</b></td>
      <td class="petit">${e(x.secteur || '—')}</td><td class="petit">${e(x.ville || '—')}</td><td><span class="badge st-${x.statut}">${U.STATUTS[x.statut]}</span></td>
      <td class="num petit">${x.potentiel ? U.argent(x.potentiel) : '—'}</td><td class="petit">${e(x.responsable_nom || '—')}</td><td class="num">${x.nb_activites}</td>
      <td class="petit">${U.depuis(x.derniere_activite)}</td><td>${x.lat != null ? '📍' : '<span class="tres-petit">—</span>'}</td></tr>`).join('')
      : '<tr><td colspan="9" class="vide">Aucune entreprise.</td></tr>';
  };
  document.getElementById('q').oninput = afficher;
  document.getElementById('corps').onclick = (ev) => { const tr = ev.target.closest('tr[data-id]'); if (tr) ouvrirEntreprise(tr.dataset.id); };
  $vue.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => {
    filtreStatut = b.dataset.s; $vue.querySelectorAll('[data-s]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.s === filtreStatut)); afficher();
  });
  afficher();
}

// ───────────── Équipe ─────────────
async function vueEquipe(silencieux) {
  if (silencieux) return;
  detruireCartes();
  const users = await API.get('/api/utilisateurs');
  $vue.innerHTML = `
    <div class="grille">
      <section class="carte" style="padding:6px 8px"><div class="table-defile"><table>
        <thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Zone</th><th>Rôle</th><th>Statut</th><th></th></tr></thead>
        <tbody>${users.map((u) => `<tr><td>${u.role === 'commercial' ? `<span class="pastille-com" style="background:${couleur(u.id)}"></span>` : ''}<b>${e(u.nom)}</b></td>
          <td class="petit">${e(u.email)}</td><td class="petit">${e(u.telephone || '—')}</td><td class="petit">${e(u.zone || '—')}</td>
          <td>${u.role === 'manager' ? 'Responsable' : 'Commercial'}</td>
          <td>${u.actif ? '<span class="badge st-client">Actif</span>' : '<span class="badge st-perdu">Désactivé</span>'}</td>
          <td style="white-space:nowrap"><button class="btn btn-petit" data-mdp="${u.id}">Mot de passe</button>
            ${u.id !== moi.id ? `<button class="btn btn-petit ${u.actif ? 'btn-danger' : ''}" data-actif="${u.id}" data-val="${u.actif ? 0 : 1}">${u.actif ? 'Désactiver' : 'Réactiver'}</button>` : ''}</td></tr>`).join('')}</tbody>
      </table></div></section>
      <form class="carte pile" id="nouvel">
        <h2>Ajouter un membre</h2>
        <label class="champ"><span>Nom complet *</span><input name="nom" required></label>
        <label class="champ"><span>Email (identifiant) *</span><input name="email" type="email" required></label>
        <label class="champ"><span>Téléphone</span><input name="telephone" type="tel"></label>
        <label class="champ"><span>Zone / secteur</span><input name="zone" placeholder="Ex. : Brazzaville Centre, Pointe-Noire"></label>
        <label class="champ"><span>Rôle</span><select name="role"><option value="commercial">Commercial (application terrain)</option><option value="manager">Responsable (tableau de bord)</option></select></label>
        <label class="champ"><span>Mot de passe provisoire * (8 caractères min.)</span><input name="mot_de_passe" minlength="8" required></label>
        <button class="btn btn-principal">Créer le compte</button>
        <p class="tres-petit" style="margin:0">Communiquez l'adresse de l'application et ces identifiants au commercial ; il pourra changer son mot de passe depuis son profil.</p>
      </form>
    </div>`;
  document.getElementById('nouvel').onsubmit = async (ev) => {
    ev.preventDefault();
    try { await API.ecrire('POST', '/api/utilisateurs', Object.fromEntries(new FormData(ev.target))); U.toast('Compte créé', 'ok'); await chargerEquipe(); vueEquipe(); }
    catch (err) { U.toast(err.message, 'erreur'); }
  };
  $vue.querySelectorAll('[data-mdp]').forEach((b) => b.onclick = async () => {
    const m = prompt('Nouveau mot de passe (8 caractères minimum) :');
    if (!m) return;
    try { await API.ecrire('PUT', `/api/utilisateurs/${b.dataset.mdp}`, { mot_de_passe: m }); U.toast('Mot de passe réinitialisé', 'ok'); }
    catch (err) { U.toast(err.message, 'erreur'); }
  });
  $vue.querySelectorAll('[data-actif]').forEach((b) => b.onclick = async () => {
    try { await API.ecrire('PUT', `/api/utilisateurs/${b.dataset.actif}`, { actif: b.dataset.val === '1' }); await chargerEquipe(); vueEquipe(); }
    catch (err) { U.toast(err.message, 'erreur'); }
  });
}

// ───────────── Fenêtres de détail ─────────────
const $modale = document.getElementById('modale'), $mc = document.getElementById('modale-contenu');
let carteModale = null;
function ouvrirModale(html) {
  carteModale?.remove(); carteModale = null;
  $mc.innerHTML = html; if (!$modale.open) $modale.showModal();
  $mc.querySelector('[data-fermer]')?.addEventListener('click', () => $modale.close());
}
$modale.addEventListener('click', (ev) => { if (ev.target === $modale) $modale.close(); });
$modale.addEventListener('close', () => { carteModale?.remove(); carteModale = null; });
const fermer = '<button class="btn btn-petit" data-fermer>Fermer</button>';

async function ouvrirActivite(id) {
  const a = await API.get(`/api/activites/${id}`);
  ouvrirModale(`
    <div class="modale-entete"><div><span class="badge ${a.statut === 'en_cours' ? 'en-direct' : ''}">${U.TYPES[a.type]}${a.statut === 'en_cours' ? ' en cours' : ''}</span>
      <h2 style="margin-top:8px">${e(a.entreprise_nom || 'Sans entreprise')}</h2>
      <div class="petit discret">${e(a.utilisateur_nom)} · ${U.dateHeure(a.debut)}${a.fin ? ' → ' + U.heure(a.fin) + ' (' + U.duree(a.debut, a.fin) + ')' : ''}</div></div>${fermer}</div>
    ${a.lat != null ? '<div id="carte-modale" class="carte-map" style="height:220px;margin-bottom:14px"></div>' : ''}
    <dl class="infos">
      ${a.adresse ? `<dt>Adresse</dt><dd>${e(a.adresse)}</dd>` : ''}
      ${a.lat != null ? `<dt>Coordonnées GPS</dt><dd class="tabnum">${(+a.lat).toFixed(6)}, ${(+a.lng).toFixed(6)}${a.precision_m ? ` (± ${Math.round(a.precision_m)} m)` : ''}</dd>` : ''}
      <dt>Personnes</dt><dd>${a.personnes.length ? a.personnes.map((p) => `<b>${e(p.nom || '')}</b>${p.fonction ? ' – ' + e(p.fonction) : ''}${p.telephone ? ' · ' + e(p.telephone) : ''}${p.email ? ' · ' + e(p.email) : ''}`).join('<br>') : '—'}</dd>
      <dt>Objet</dt><dd>${e(a.objet || '—')}</dd>
      <dt>Résultat</dt><dd>${a.resultat ? `<span class="badge rs-${a.resultat}">${U.RESULTATS[a.resultat]}</span>` : '—'}</dd>
      <dt>Compte rendu</dt><dd style="white-space:pre-line">${e(a.notes || '—')}</dd>
      <dt>Prochaine action</dt><dd>${e(a.prochaine_action || '—')}${a.date_relance ? ` · relance le <b>${U.date(a.date_relance + 'T12:00')}</b>${a.relance_faite ? ' (faite)' : ''}` : ''}</dd>
    </dl>
    ${a.entreprise_id ? `<p><a href="#" data-ouvrir-entreprise="${a.entreprise_id}">Ouvrir la fiche entreprise →</a></p>` : ''}`);
  if (a.lat != null) {
    carteModale = L.map('carte-modale', { scrollWheelZoom: false }).setView([a.lat, a.lng], 17);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(carteModale);
    if (a.precision_m) L.circle([a.lat, a.lng], { radius: a.precision_m, color: couleur(a.utilisateur_id), weight: 1, fillOpacity: .1 }).addTo(carteModale);
    L.marker([a.lat, a.lng], { icon: repere(couleur(a.utilisateur_id), initiales(a.utilisateur_nom)) }).addTo(carteModale);
  }
}

async function ouvrirEntreprise(id) {
  const x = await API.get(`/api/entreprises/${id}`);
  ouvrirModale(`
    <div class="modale-entete"><div><span class="badge st-${x.statut}">${U.STATUTS[x.statut]}</span><h2 style="margin-top:8px">${e(x.nom)}</h2>
      <div class="petit discret">${e([x.secteur, x.ville].filter(Boolean).join(' · '))}</div></div>${fermer}</div>
    <div class="grille-2" style="margin-bottom:14px">
      <label class="champ"><span>Statut</span><select id="m-statut">${Object.entries(U.STATUTS).map(([k, v]) => `<option value="${k}" ${x.statut === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="champ"><span>Commercial responsable</span><select id="m-resp"><option value="">—</option>${equipe.map((c) => `<option value="${c.id}" ${x.responsable_id === c.id ? 'selected' : ''}>${e(c.nom)}</option>`).join('')}</select></label>
    </div>
    <dl class="infos">
      <dt>Adresse</dt><dd>${e(x.adresse || '—')}${x.lat != null ? ` · <a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${x.lat},${x.lng}">voir sur la carte</a>` : ''}</dd>
      <dt>Téléphone / e-mail</dt><dd>${e([x.telephone, x.email].filter(Boolean).join(' · ') || '—')}</dd>
      <dt>Potentiel</dt><dd>${U.argent(x.potentiel)}</dd>
      <dt>Source</dt><dd>${e(x.source || '—')}</dd>
      ${x.notes ? `<dt>Notes</dt><dd style="white-space:pre-line">${e(x.notes)}</dd>` : ''}
      <dt>Contacts</dt><dd>${x.contacts.length ? x.contacts.map((c) => `<b>${e(c.nom)}</b>${c.fonction ? ' – ' + e(c.fonction) : ''}${c.telephone ? ' · ' + e(c.telephone) : ''}${c.email ? ' · ' + e(c.email) : ''}`).join('<br>') : '—'}</dd>
    </dl>
    <h3 style="margin:18px 0 6px">Historique (${x.activites.length})</h3>
    <table><tbody>${x.activites.map((a) => `<tr class="cliquable" data-ouvrir-activite="${a.id}"><td class="petit tabnum" style="white-space:nowrap">${U.dateHeure(a.debut)}</td>
      <td class="petit">${U.TYPES_COURTS[a.type]} · ${e(a.utilisateur_nom)}</td><td class="petit">${e(a.objet || '')}</td>
      <td>${a.resultat ? `<span class="badge rs-${a.resultat}">${U.RESULTATS[a.resultat]}</span>` : ''}</td></tr>`).join('') || '<tr><td class="vide">Aucune activité</td></tr>'}</tbody></table>
    <p style="margin-top:16px"><button class="btn btn-petit btn-danger" id="m-suppr">Supprimer l'entreprise</button></p>`);
  const maj = async (corps) => { try { await API.ecrire('PUT', `/api/entreprises/${x.id}`, corps); U.toast('Enregistré', 'ok'); } catch (err) { U.toast(err.message, 'erreur'); } };
  document.getElementById('m-statut').onchange = (ev) => maj({ statut: ev.target.value });
  document.getElementById('m-resp').onchange = (ev) => maj({ responsable_id: ev.target.value });
  document.getElementById('m-suppr').onclick = async () => {
    if (!confirm(`Supprimer « ${x.nom} », ses contacts, et détacher ses activités ?`)) return;
    await API.ecrire('DELETE', `/api/entreprises/${x.id}`); $modale.close(); U.toast('Entreprise supprimée'); rafraichir();
  };
}

// ───────────── Démarrage ─────────────
if (moi) {
  chargerEquipe().then(() => rafraichir());
  minuteur = setInterval(() => { if (!document.hidden && !$modale.open) rafraichir(true); }, 30000);
}
