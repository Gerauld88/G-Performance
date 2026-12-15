// Remplit la base avec des données de démonstration (entreprises fictives, Brazzaville et Pointe-Noire).
// Usage : npm run demo   (ATTENTION : efface les données existantes)
'use strict';
const { db, initialiser, ENLIGNE, nouvelId, hacherMotDePasse } = require('./db');

const MDP = 'demo1234';
const iso = (d) => d.toISOString();
const alea = (min, max) => min + Math.random() * (max - min);
const choisir = (t) => t[Math.floor(Math.random() * t.length)];
const proche = (lat, lng, m) => [lat + alea(-m, m) / 111000, lng + alea(-m, m) / 111000];

const QUARTIERS = {
  Brazzaville: [['Centre-ville', -4.2690, 15.2840], ['Poto-Poto', -4.2600, 15.2780], ['Bacongo', -4.2830, 15.2600], ['Moungali', -4.2520, 15.2660],
    ['Ouenzé', -4.2380, 15.2770], ['Talangaï', -4.2130, 15.2780], ['Plateau des 15 ans', -4.2580, 15.2580], ['Mpila', -4.2440, 15.2950]],
  'Pointe-Noire': [['Centre-ville', -4.7790, 11.8635], ['Loandjili', -4.7600, 11.8800], ['Tié-Tié', -4.7930, 11.8650], ['Mpita', -4.7850, 11.8500]],
};
const ENTREPRISES = [
  ['Congo Logistique Express', 'Transport / Logistique'], ['Banque Mutuelle du Pool', 'Banque / Finance'], ['Assurances Kintélé', 'Assurance'],
  ['Clinique Les Palmiers', 'Santé'], ['BTP Djoué Construction', 'BTP'], ['Hôtel Le Fleuve', 'Hôtellerie'], ['Pharmacie de la Corniche', 'Santé'],
  ['Cabinet Expertise Mbemba', 'Banque / Finance'], ['Télécom Services Congo', 'Télécoms'], ['Ets Moukoko & Fils', 'Commerce'],
  ['École Supérieure Ngouabi Business', 'Éducation'], ['Énergie Verte Congo', 'Pétrole / Énergie'], ['Boulangerie Le Bon Pain', 'Commerce'],
  ['Groupe Industriel Likouala', 'Industrie'], ['ONG Santé Pour Tous', 'ONG'], ['Supermarché Poto-Poto Plus', 'Commerce'],
  ['Atlantic Offshore Services', 'Pétrole / Énergie'], ['Port Logistics Pointe-Noire', 'Transport / Logistique'], ['Clinique Côte Sauvage', 'Santé'],
  ['Mairie de Talangaï', 'Administration'], ['Imprimerie Nationale Moderne', 'Industrie'], ['Agence Voyages Mayombe', 'Transport / Logistique'],
  ['Société Agricole du Niari', 'Industrie'], ['Microfinance Espoir', 'Banque / Finance'],
];
const PRENOMS = ['Grâce', 'Arsène', 'Chancelvie', 'Rodrigue', 'Merveille', 'Destin', 'Prisca', 'Junior', 'Exaucé', 'Bénie', 'Christ', 'Ornella'];
const NOMS = ['Mabiala', 'Nkounkou', 'Okemba', 'Massamba', 'Ngoma', 'Mouanda', 'Ibara', 'Bouanga', 'Itoua', 'Samba', 'Loubaki', 'Ondongo'];
const FONCTIONS = ['Directeur général', 'DRH', 'Directeur financier', 'Responsable formation', 'Assistante de direction', 'Gérant'];
const OBJETS = ['Présentation de nos offres', 'Formation (inscription)', 'Formation Power BI', 'Suivi client', 'Prise de besoin', 'Remise de devis'];
const NOTES = [
  "Intéressé par la formation Power BI pour l'équipe finance (6 personnes). Demande un programme détaillé.",
  'Budget formation voté en janvier. Rappeler début du mois prochain.',
  "Le DG n'était pas disponible, rencontré son assistante. Documentation laissée.",
  'Besoin de tableaux de bord pour le suivi des ventes. Proposition à envoyer cette semaine.',
  'Déjà un prestataire, mais ouvert à une comparaison. Envoyer nos références.',
  'Très bon accueil. Souhaite une session intra-entreprise.',
];

// Toutes les écritures sont regroupées puis envoyées en un seul lot (tout ou rien).
const lot = [['DELETE FROM activites'], ['DELETE FROM contacts'], ['DELETE FROM entreprises'], ['DELETE FROM sessions'], ['DELETE FROM utilisateurs']];
const instruction = (sql) => ({ run: (...args) => lot.push([sql, ...args]) });
{
  const insU = instruction('INSERT INTO utilisateurs (id, nom, email, telephone, role, zone, mot_de_passe, cree_le) VALUES (?,?,?,?,?,?,?,?)');
  const h = hacherMotDePasse(MDP), t0 = iso(new Date(Date.now() - 30 * 864e5));
  insU.run(nouvelId(), 'Responsable commercial', 'manager@demo.cg', '+242 06 000 00 00', 'manager', null, h, t0);
  const coms = [
    ['Christelle Mabiala', 'christelle@demo.cg', 'Brazzaville'], ['Jordy Nkounkou', 'jordy@demo.cg', 'Brazzaville'],
    ['Patricia Okemba', 'patricia@demo.cg', 'Brazzaville'], ['Hervé Massamba', 'herve@demo.cg', 'Pointe-Noire'],
  ].map(([nom, email, zone], i) => { const id = nouvelId(); insU.run(id, nom, email, `+242 06 55${i} 12 3${i}`, 'commercial', zone, h, t0); return { id, nom, zone }; });

  const insE = instruction(`INSERT INTO entreprises (id, nom, secteur, adresse, ville, lat, lng, telephone, statut, potentiel, source, responsable_id, cree_par, cree_le, maj_le)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const insC = instruction('INSERT INTO contacts (id, entreprise_id, nom, fonction, telephone, cree_le) VALUES (?,?,?,?,?,?)');
  const ents = ENTREPRISES.map(([nom, secteur], i) => {
    const ville = /Pointe-Noire|Atlantic|Côte Sauvage|Niari/.test(nom) ? 'Pointe-Noire' : 'Brazzaville';
    const [quartier, qlat, qlng] = choisir(QUARTIERS[ville]);
    const [lat, lng] = proche(qlat, qlng, 600);
    const resp = choisir(coms.filter((c) => c.zone === ville));
    const id = nouvelId();
    const cree = iso(new Date(Date.now() - alea(2, 28) * 864e5));
    insE.run(id, nom, secteur, `Av. ${choisir(['de la Paix', 'Matsoua', 'des Trois Martyrs', 'Charles de Gaulle', 'Loutassi', 'Félix Éboué'])}, ${quartier}`, ville,
      lat, lng, `+242 05 ${String(100 + i * 7).slice(-3)} ${String(10 + i).slice(-2)} ${String(40 + i).slice(-2)}`,
      choisir(['prospect', 'prospect', 'qualifie', 'proposition', 'client', 'perdu']), Math.round(alea(5, 60)) * 100000,
      choisir(['Visite terrain', 'Téléprospection', 'Recommandation']), resp.id, resp.id, cree, cree);
    for (let k = 0; k < 1 + (i % 3); k++) insC.run(nouvelId(), id, `${choisir(PRENOMS)} ${choisir(NOMS)}`, choisir(FONCTIONS), `+242 06 ${400 + i} ${10 + k} ${20 + i}`, cree);
    return { id, nom, lat, lng, ville, resp };
  });

  const insA = instruction(`INSERT INTO activites (id, type, utilisateur_id, entreprise_id, debut, fin, lat, lng, precision_m, adresse, personnes, objet, resultat,
    prochaine_action, date_relance, relance_faite, notes, statut, cree_le, maj_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const jour = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const maintenant = new Date();
  for (const c of coms) {
    const mesEnts = ents.filter((x) => x.ville === c.zone);
    for (let j = 13; j >= 0; j--) {
      const d = new Date(maintenant); d.setDate(d.getDate() - j);
      if (d.getDay() === 0) continue;                       // pas de visite le dimanche
      let h = new Date(d); h.setHours(8, Math.round(alea(0, 40)), 0, 0);
      const nb = j === 0 ? 2 : Math.round(alea(2, 5));
      for (let v = 0; v < nb; v++) {
        if (h > maintenant) break;
        const x = choisir(mesEnts);
        const duree = Math.round(alea(20, 75));
        const fin = new Date(+h + duree * 60000);
        if (fin > new Date(+maintenant - 60 * 60000)) break;
        const enCours = false;
        const [lat, lng] = proche(x.lat, x.lng, 25);
        const res = enCours ? null : choisir(['interesse', 'a_relancer', 'devis', 'pas_interesse', 'interesse', 'signe', 'a_relancer']);
        const relance = ['a_relancer', 'interesse', 'devis'].includes(res) ? jour(new Date(+d + alea(-3, 10) * 864e5)) : null;
        insA.run(nouvelId(), 'visite', c.id, x.id, iso(h), enCours ? null : iso(fin), lat, lng, Math.round(alea(6, 30)), null,
          JSON.stringify([{ nom: `${choisir(PRENOMS)} ${choisir(NOMS)}`, fonction: choisir(FONCTIONS) }]), choisir(OBJETS), res,
          relance ? choisir(['Envoyer la proposition', 'Rappeler le DG', 'Envoyer le programme de formation', 'Planifier une démo']) : null,
          relance, relance && relance < jour(maintenant) && Math.random() < .8 ? 1 : 0, enCours ? null : choisir(NOTES),
          enCours ? 'en_cours' : 'terminee', iso(h), iso(enCours ? h : fin));
        h = new Date(+fin + alea(25, 80) * 60000);
      }
      // Aujourd'hui : trois commerciaux sont en visite en ce moment.
      if (j === 0 && c !== coms[2]) {
        const x = choisir(mesEnts), debut = new Date(+maintenant - alea(10, 50) * 60000);
        const [lat, lng] = proche(x.lat, x.lng, 20);
        insA.run(nouvelId(), 'visite', c.id, x.id, iso(debut), null, lat, lng, 9, null, '[]', null, null, null, null, 0, null, 'en_cours', iso(debut), iso(debut));
      }
      // Téléprospection l'après-midi
      for (let a = 0; a < Math.round(alea(0, 4)); a++) {
        const x = choisir(ents);
        const t = new Date(d); t.setHours(15, Math.round(alea(0, 150)), 0, 0);
        if (t > maintenant) continue;
        insA.run(nouvelId(), choisir(['appel', 'appel', 'email', 'rdv']), c.id, x.id, iso(t), null, null, null, null, null,
          JSON.stringify([{ nom: `${choisir(PRENOMS)} ${choisir(NOMS)}`, fonction: choisir(FONCTIONS) }]), choisir(OBJETS),
          choisir(['interesse', 'a_relancer', 'injoignable', 'pas_interesse']), null, null, 0, null, 'terminee', iso(t), iso(t));
      }
    }
  }
}

(async () => {
  await initialiser();
  await db.lot(lot);
  console.log(`Données de démonstration créées (${lot.length} écritures, base ${ENLIGNE ? 'Turso en ligne' : 'locale'}).
  Responsable : manager@demo.cg / ${MDP}
  Commerciaux : christelle@demo.cg, jordy@demo.cg, patricia@demo.cg, herve@demo.cg / ${MDP}`);
})().catch((e) => { console.error('Échec :', e.message); process.exit(1); });
