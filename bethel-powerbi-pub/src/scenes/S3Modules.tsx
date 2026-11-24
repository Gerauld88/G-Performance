import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, sec, TL} from '../theme';
import {clamp, easeIn, easeInOut, easeOut, mix, nf, prog} from '../ui/anim';
import {Fond, Particules, Trainee} from '../ui/Ambiance';
import {Anneau, Barres, CarteKPI, Courbe, Panneau} from '../ui/Graphiques';
import {IcCheck, IcEcran, IcFichier, IcNuage} from '../ui/Icones';
import {LigneMasquee} from '../ui/Texte';

/**
 * SÉQUENCE 3 (13–28 s) — LE PROGRAMME
 * Cinq tableaux rapides : un module = 3 s, chacun avec son illustration animée.
 */
const IW = 900;
const IH = 640;
const DUREE_MODULE = 90;

const MODULES = [
  {n: '01', titre: 'IMPORTATION\nET NETTOYAGE\nDES DONNÉES', comp: 'import'},
  {n: '02', titre: 'MODÉLISATION\nDES DONNÉES', comp: 'modele'},
  {n: '03', titre: 'TABLEAUX\nDE BORD\nINTERACTIFS', comp: 'tdb'},
  {n: '04', titre: 'DAX ET\nINDICATEURS DE\nPERFORMANCE', comp: 'dax'},
  {n: '05', titre: 'PUBLICATION\nET PARTAGE\nDES RAPPORTS', comp: 'pub'},
] as const;

/* ------------------------------------------------------------ MODULE 01 */
const Import: React.FC = () => {
  const f = useCurrentFrame();
  const fichiers = ['ventes_2026.xlsx', 'clients.xlsx', 'stocks.csv'];
  const brut = [
    ['  brazzaville', '12.450,00', '03/12/26', 'n/a'],
    ['BZV', '', '2026-12-04', 'Client A'],
    ['Pointe noire ', '8 930', '5 déc.', 'client b'],
    ['P-Noire', '#N/A', '06/12/2026', ''],
    ['dolisie', '4.210', '07-12-26', 'CLIENT C'],
  ];
  const propre = [
    ['Brazzaville', '12 450', '03/12/2026', 'Client A'],
    ['Brazzaville', '9 870', '04/12/2026', 'Client A'],
    ['Pointe-Noire', '8 930', '05/12/2026', 'Client B'],
    ['Pointe-Noire', '7 640', '06/12/2026', 'Client B'],
    ['Dolisie', '4 210', '07/12/2026', 'Client C'],
  ];
  const scan = prog(f, 36, 64, easeInOut);
  const tableApp = prog(f, 24, 36);
  return (
    <div style={{position: 'relative', width: IW, height: IH}}>
      {fichiers.map((nom, i) => {
        const p = prog(f, i * 5, 26 + i * 5, easeInOut);
        const x = mix(-40, 300, p);
        const y = mix(80 + i * 150, 300, p);
        return (
          <div
            key={nom}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `scale(${mix(1, 0.3, p)})`,
              opacity: 1 - prog(f, 20 + i * 5, 28 + i * 5),
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 16px',
              background: C.panneauClair,
              border: `1px solid ${C.trait}`,
              borderRadius: 10,
              color: C.texte,
              fontFamily: F.texte,
              fontWeight: 600,
              fontSize: 18,
            }}
          >
            <div style={{width: 34, height: 40, borderRadius: 4, background: C.vert, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 800}}>
              {nom.endsWith('csv') ? 'CSV' : 'XLS'}
            </div>
            {nom}
          </div>
        );
      })}
      <Panneau style={{left: 230, top: 40, width: 650, height: 560, opacity: tableApp}} titre="Power Query · Transformation des données">
        <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
          {['Supprimer les doublons', 'Type : Date', 'Remplacer les valeurs'].map((t, i) => (
            <div
              key={t}
              style={{
                fontFamily: F.texte,
                fontSize: 13,
                padding: '6px 10px',
                borderRadius: 6,
                color: prog(f, 40 + i * 6, 46 + i * 6) > 0.5 ? '#fff' : C.texte2,
                background: prog(f, 40 + i * 6, 46 + i * 6) > 0.5 ? C.vert : 'rgba(255,255,255,0.06)',
              }}
            >
              {t}
            </div>
          ))}
        </div>
        <div style={{position: 'relative', fontFamily: F.mono, fontSize: 16}}>
          <div style={{display: 'flex', color: C.texte, background: 'rgba(42,123,34,0.3)', borderRadius: 4}}>
            {['ABC Ville', '1.2 Montant', '▦ Date', 'ABC Client'].map((h) => (
              <div key={h} style={{flex: 1, padding: '8px 10px'}}>{h}</div>
            ))}
          </div>
          {brut.map((r, i) => {
            const yScan = scan * (brut.length * 52 + 20);
            const nettoye = yScan > i * 52 + 26;
            const ligne = nettoye ? propre[i] : r;
            return (
              <div key={i} style={{display: 'flex', borderBottom: `1px solid ${C.trait}`, height: 52, alignItems: 'center'}}>
                {ligne.map((v, j) => (
                  <div
                    key={j}
                    style={{
                      flex: 1,
                      padding: '0 10px',
                      color: nettoye ? C.texte : v === '' || v === '#N/A' || v === 'n/a' ? C.orangeClair : C.texte2,
                      background: !nettoye && (v === '' || v === '#N/A' || v === 'n/a') ? 'rgba(204,102,0,0.15)' : undefined,
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: j === 1 ? 'flex-end' : 'flex-start',
                      fontStyle: !nettoye && j === 0 ? 'italic' : undefined,
                    }}
                  >
                    {v === '' && !nettoye ? '(vide)' : v}
                  </div>
                ))}
              </div>
            );
          })}
          {scan > 0 && scan < 1 && (
            <div
              style={{
                position: 'absolute',
                left: -10,
                right: -10,
                top: 38 + scan * (brut.length * 52),
                height: 3,
                background: C.vertClair,
                boxShadow: `0 0 24px 8px ${C.vertLueur}`,
              }}
            />
          )}
        </div>
        <div
          style={{
            marginTop: 22,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 16px',
            borderRadius: 30,
            background: 'rgba(42,123,34,0.25)',
            border: `1px solid ${C.vertClair}`,
            color: C.texte,
            fontFamily: F.texte,
            fontWeight: 600,
            fontSize: 17,
            opacity: prog(f, 64, 74),
            transform: `scale(${mix(0.8, 1, prog(f, 64, 74))})`,
          }}
        >
          <IcCheck couleur={C.vertClair} taille={22} /> 1 248 lignes nettoyées et structurées
        </div>
      </Panneau>
    </div>
  );
};

/* ------------------------------------------------------------ MODULE 02 */
const TableModele: React.FC<{nom: string; champs: string[]; x: number; y: number; app: number; fait?: boolean}> = ({nom, champs, x, y, app, fait}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 210,
      transform: `translate(-50%, -50%) scale(${mix(0.6, 1, app)})`,
      opacity: app,
      background: C.panneauClair,
      border: `1.5px solid ${fait ? C.orangeClair : C.trait}`,
      borderRadius: 10,
      overflow: 'hidden',
      boxShadow: fait ? `0 0 30px ${C.orangeLueur}` : '0 10px 30px rgba(0,0,0,0.4)',
      fontFamily: F.texte,
    }}
  >
    <div style={{background: fait ? C.orange : C.vert, color: '#fff', fontWeight: 700, fontSize: 17, padding: '8px 12px'}}>{nom}</div>
    {champs.map((c) => (
      <div key={c} style={{color: C.texte2, fontSize: 14, padding: '5px 12px', borderTop: `1px solid ${C.trait}`}}>
        {c}
      </div>
    ))}
  </div>
);

const Modele: React.FC = () => {
  const f = useCurrentFrame();
  const cx = IW / 2;
  const cy = IH / 2;
  const dims = [
    {nom: 'Clients', champs: ['ID Client', 'Nom', 'Ville'], x: 140, y: 140},
    {nom: 'Produits', champs: ['ID Produit', 'Catégorie', 'Prix'], x: IW - 140, y: 140},
    {nom: 'Calendrier', champs: ['Date', 'Mois', 'Année'], x: 140, y: IH - 130},
    {nom: 'Régions', champs: ['ID Région', 'Région', 'Pays'], x: IW - 140, y: IH - 130},
  ];
  return (
    <div style={{position: 'relative', width: IW, height: IH}}>
      <svg width={IW} height={IH} style={{position: 'absolute', inset: 0}}>
        {dims.map((d, i) => {
          const p = prog(f, 24 + i * 5, 46 + i * 5, easeInOut);
          const x2 = mix(cx, d.x, p);
          const y2 = mix(cy, d.y, p);
          const t = ((f - 50 - i * 7) % 30) / 30;
          return (
            <g key={d.nom}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={C.orangeClair} strokeWidth={2.5} opacity={0.85} style={{filter: `drop-shadow(0 0 5px ${C.orangeClair})`}} />
              {f > 50 && (
                <circle cx={mix(d.x, cx, t)} cy={mix(d.y, cy, t)} r={5} fill="#fff" style={{filter: `drop-shadow(0 0 6px ${C.orangeClair})`}} />
              )}
              <text x={mix(cx, d.x, 0.22)} y={mix(cy, d.y, 0.22) - 8} fill={C.orangeClair} fontSize={18} fontFamily={F.mono} opacity={prog(f, 44, 54)}>
                *
              </text>
              <text x={mix(cx, d.x, 0.7)} y={mix(cy, d.y, 0.7) - 8} fill={C.vertClair} fontSize={18} fontFamily={F.mono} opacity={prog(f, 44, 54)}>
                1
              </text>
            </g>
          );
        })}
      </svg>
      <TableModele nom="Ventes" champs={['ID Client', 'ID Produit', 'Date', 'Quantité', 'Montant']} x={cx} y={cy} app={prog(f, 0, 18)} fait />
      {dims.map((d, i) => (
        <TableModele key={d.nom} {...d} app={prog(f, 8 + i * 4, 26 + i * 4)} />
      ))}
      <div
        style={{
          position: 'absolute',
          left: cx,
          bottom: -6,
          transform: 'translateX(-50%)',
          fontFamily: F.texte,
          fontWeight: 600,
          fontSize: 17,
          color: C.texte2,
          opacity: prog(f, 58, 70),
          whiteSpace: 'nowrap',
        }}
      >
        Schéma en étoile · relations 1 → *
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ MODULE 03 */
const TdB: React.FC = () => {
  const f = useCurrentFrame();
  const filtre = prog(f, 56, 62) > 0.5; // clic sur le segment
  const curseurP = prog(f, 40, 56, easeInOut);
  return (
    <div style={{position: 'relative', width: IW, height: IH}}>
      <Panneau apparition={0} style={{left: 0, top: 0, width: IW, height: 64, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 12}}>
        <div style={{fontFamily: F.texte, color: C.texte2, fontSize: 15}}>Filtrer par ville :</div>
        {['Toutes', 'Brazzaville', 'Pointe-Noire'].map((t, i) => {
          const actif = filtre ? i === 1 : i === 0;
          return (
            <div
              key={t}
              style={{
                fontFamily: F.texte,
                fontWeight: 600,
                fontSize: 15,
                padding: '7px 14px',
                borderRadius: 20,
                background: actif ? C.orange : 'rgba(255,255,255,0.06)',
                color: actif ? '#fff' : C.texte2,
                boxShadow: actif ? `0 0 14px ${C.orangeLueur}` : undefined,
              }}
            >
              {t}
            </div>
          );
        })}
      </Panneau>
      <CarteKPI style={{left: 0, top: 84, width: 280, height: 130}} label="Chiffre d’affaires" valeur={filtre ? 118.2 : 248.6} dec={1} suffixe="M FCFA" delta={filtre ? '21,7 %' : '18,4 %'} debut={filtre ? 52 : 6} />
      <CarteKPI style={{left: 300, top: 84, width: 280, height: 130}} label="Clients actifs" valeur={filtre ? 1124 : 2618} delta="12,5 %" debut={filtre ? 54 : 10} couleur={C.vertClair} />
      <Panneau apparition={14} style={{left: 600, top: 84, width: 300, height: 290}} titre="Canaux">
        <Anneau key={filtre ? 'b' : 'a'} taille={200} debut={filtre ? 56 : 20} centre={filtre ? '71 %' : '62 %'} sous="direct" parts={[{v: filtre ? 71 : 62, c: C.orangeClair}, {v: 20, c: C.vertClair}, {v: 9, c: '#6B7684'}]} />
      </Panneau>
      <Panneau apparition={18} style={{left: 0, top: 234, width: 580, height: 406}} titre="Ventes mensuelles">
        <Barres key={filtre ? 'b' : 'a'} w={540} h={320} debut={filtre ? 56 : 22} accent={11} donnees={filtre ? [6, 7, 7.5, 8, 9.4, 8.8, 10, 11, 10.5, 12, 12.6, 14] : [12, 14.5, 13.8, 16.2, 17.9, 17.1, 19.6, 21.4, 20.8, 23.5, 24.9, 26.8]} etiquettes={['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']} />
      </Panneau>
      <Panneau apparition={26} style={{left: 600, top: 394, width: 300, height: 246}} titre="Tendance">
        <Courbe key={filtre ? 'b' : 'a'} id={filtre ? 'tdb2' : 'tdb1'} w={262} h={170} debut={filtre ? 56 : 30} duree={30} donnees={filtre ? [3, 4, 3.6, 5, 5.8, 6.9, 7.5] : [5, 6.2, 5.8, 7.4, 8.1, 9.6, 11]} />
      </Panneau>
      {/* curseur */}
      <svg
        width={34}
        height={40}
        viewBox="0 0 24 28"
        style={{
          position: 'absolute',
          left: mix(520, 205, curseurP),
          top: mix(260, 26, curseurP),
          transform: `scale(${f > 54 && f < 60 ? 0.85 : 1})`,
          opacity: prog(f, 36, 42) * (1 - prog(f, 80, 88)),
          filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))',
        }}
      >
        <path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill="#fff" stroke="#111" strokeWidth={1.4} />
      </svg>
      {f > 55 && f < 75 && (
        <div
          style={{
            position: 'absolute',
            left: 214 - 30 * prog(f, 55, 75),
            top: 34 - 30 * prog(f, 55, 75),
            width: 60 * prog(f, 55, 75),
            height: 60 * prog(f, 55, 75),
            borderRadius: '50%',
            border: `2px solid ${C.orangeClair}`,
            opacity: 1 - prog(f, 55, 75),
          }}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------ MODULE 04 */
const CODE: {t: string; c: string}[][] = [
  [{t: 'CA Total', c: '#FFFFFF'}, {t: ' = ', c: C.discret}],
  [{t: 'SUMX', c: C.orangeClair}, {t: ' (', c: C.discret}],
  [{t: '    Ventes', c: C.vertClair}, {t: ',', c: C.discret}],
  [{t: '    Ventes', c: C.vertClair}, {t: '[Quantité]', c: '#D9DEE4'}, {t: ' * ', c: C.discret}, {t: 'Ventes', c: C.vertClair}, {t: '[Prix]', c: '#D9DEE4'}],
  [{t: ')', c: C.discret}],
  [],
  [{t: 'Croissance %', c: '#FFFFFF'}, {t: ' = ', c: C.discret}],
  [{t: 'DIVIDE', c: C.orangeClair}, {t: ' ( ', c: C.discret}, {t: '[CA Total]', c: '#D9DEE4'}, {t: ' - ', c: C.discret}, {t: '[CA N-1]', c: '#D9DEE4'}, {t: ', ', c: C.discret}, {t: '[CA N-1]', c: '#D9DEE4'}, {t: ' )', c: C.discret}],
];

const Dax: React.FC = () => {
  const f = useCurrentFrame();
  const total = CODE.reduce((a, l) => a + l.reduce((b, s) => b + s.t.length, 0) + 1, 0);
  let reste = Math.floor(interpolate(f, [2, 50], [0, total], clamp));
  return (
    <div style={{position: 'relative', width: IW, height: IH}}>
      <Panneau apparition={0} style={{left: 0, top: 0, width: IW, height: 370, padding: 0}}>
        <div style={{display: 'flex', gap: 8, padding: '12px 16px', borderBottom: `1px solid ${C.trait}`, alignItems: 'center'}}>
          <div style={{width: 11, height: 11, borderRadius: '50%', background: C.orange}} />
          <div style={{width: 11, height: 11, borderRadius: '50%', background: '#6B7684'}} />
          <div style={{width: 11, height: 11, borderRadius: '50%', background: C.vert}} />
          <div style={{marginLeft: 14, fontFamily: F.texte, fontSize: 15, color: C.texte2}}>Mesures DAX</div>
        </div>
        <div style={{padding: '16px 22px', fontFamily: F.mono, fontSize: 22, lineHeight: 1.55}}>
          {CODE.map((ligne, i) => {
            const morceaux: React.ReactNode[] = [];
            for (const [k, s] of ligne.entries()) {
              const n = Math.max(0, Math.min(s.t.length, reste));
              reste -= n;
              morceaux.push(
                <span key={k} style={{color: s.c}}>
                  {s.t.slice(0, n)}
                </span>,
              );
            }
            reste -= 1;
            return (
              <div key={i} style={{display: 'flex', minHeight: 34}}>
                <span style={{color: '#4A5462', width: 36, flexShrink: 0}}>{i + 1}</span>
                <span style={{whiteSpace: 'pre'}}>{morceaux}</span>
                {reste < 0 && reste > -2 && <span style={{width: 12, background: Math.floor(f / 8) % 2 ? C.orangeClair : 'transparent'}} />}
              </div>
            );
          })}
        </div>
      </Panneau>
      <CarteKPI style={{left: 0, top: 400, width: 430, height: 160}} taille={50} label="CA Total" valeur={248.6} dec={1} suffixe="M FCFA" delta="calcul dynamique" debut={46} />
      <CarteKPI style={{left: 470, top: 400, width: 430, height: 160}} taille={50} label="Croissance %" valeur={24.3} dec={1} prefixe="+" suffixe="%" delta="vs année N-1" debut={54} couleur={C.vertClair} />
    </div>
  );
};

/* ------------------------------------------------------------ MODULE 05 */
const Publication: React.FC = () => {
  const f = useCurrentFrame();
  const barre = prog(f, 14, 44, easeInOut);
  const envol = prog(f, 44, 58, easeIn);
  const appareils = [
    {Ic: IcEcran, nom: 'Ordinateur', x: 130},
    {Ic: IcEcran, nom: 'Tablette', x: 450},
    {Ic: IcEcran, nom: 'Smartphone', x: 770},
  ];
  return (
    <div style={{position: 'relative', width: IW, height: IH}}>
      {/* rapport miniature */}
      <div
        style={{
          position: 'absolute',
          left: IW / 2,
          top: mix(150, 70, envol),
          transform: `translate(-50%, -50%) scale(${mix(1, 0.4, envol)})`,
          opacity: 1 - prog(f, 56, 62),
        }}
      >
        <Panneau apparition={0} style={{position: 'relative', width: 520, height: 230}}>
          <div style={{display: 'flex', gap: 12, alignItems: 'center', fontFamily: F.texte, color: C.texte, fontWeight: 700, fontSize: 18}}>
            <IcFichier couleur={C.orangeClair} taille={24} /> Rapport_Performance_2026.pbix
          </div>
          <div style={{marginTop: 16, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.08)', overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${barre * 100}%`, background: `linear-gradient(90deg, ${C.orange}, ${C.orangeClair})`, boxShadow: `0 0 12px ${C.orangeLueur}`}} />
          </div>
          <div style={{marginTop: 12, fontFamily: F.texte, fontSize: 16, color: C.texte2, display: 'flex', justifyContent: 'space-between'}}>
            <span>{barre < 1 ? 'Publication dans Power BI Service…' : 'Rapport publié'}</span>
            <b style={{color: C.texte}}>{Math.round(barre * 100)} %</b>
          </div>
          <div style={{marginTop: 18, display: 'flex', gap: 10}}>
            <div style={{padding: '9px 18px', borderRadius: 8, background: f > 8 && f < 14 ? C.orangeClair : C.orange, color: '#fff', fontFamily: F.texte, fontWeight: 700, fontSize: 15}}>Publier</div>
            <div style={{padding: '9px 18px', borderRadius: 8, background: 'rgba(255,255,255,0.07)', color: C.texte2, fontFamily: F.texte, fontWeight: 600, fontSize: 15}}>Partager</div>
          </div>
        </Panneau>
      </div>
      {/* nuage */}
      <div
        style={{
          position: 'absolute',
          left: IW / 2,
          top: 70,
          transform: `translate(-50%, -50%) scale(${mix(0.4, 1, prog(f, 50, 62))})`,
          opacity: prog(f, 50, 60),
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,134,42,0.35), rgba(5,7,10,0) 70%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IcNuage taille={72} couleur={C.orangeClair} />
      </div>
      <svg width={IW} height={IH} style={{position: 'absolute', inset: 0}}>
        {appareils.map((a, i) => {
          const p = prog(f, 56 + i * 3, 70 + i * 3, easeInOut);
          return (
            <line
              key={i}
              x1={IW / 2}
              y1={120}
              x2={mix(IW / 2, a.x, p)}
              y2={mix(120, 380, p)}
              stroke={C.vertClair}
              strokeWidth={2.5}
              strokeDasharray="8 6"
              strokeDashoffset={-f * 2}
              opacity={0.9}
            />
          );
        })}
      </svg>
      {appareils.map((a, i) => {
        const p = prog(f, 62 + i * 4, 76 + i * 4);
        const w = i === 0 ? 230 : i === 1 ? 170 : 96;
        const h = i === 0 ? 150 : i === 1 ? 125 : 170;
        return (
          <div key={i} style={{position: 'absolute', left: a.x, top: 470, transform: `translate(-50%, -50%) scale(${mix(0.6, 1, p)})`, opacity: p, textAlign: 'center'}}>
            <div
              style={{
                width: w,
                height: h,
                borderRadius: i === 0 ? 8 : 14,
                border: `3px solid ${C.texte2}`,
                background: '#0D1218',
                padding: 8,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 5,
                margin: '0 auto',
              }}
            >
              <div style={{background: C.orange, borderRadius: 3, opacity: 0.9}} />
              <div style={{background: C.vert, borderRadius: 3}} />
              <div style={{background: 'rgba(255,255,255,0.15)', borderRadius: 3, gridColumn: 'span 2'}} />
            </div>
            {i === 0 && <div style={{width: 270, height: 10, background: C.texte2, borderRadius: '0 0 8px 8px', margin: '0 auto'}} />}
            <div style={{marginTop: 10, fontFamily: F.texte, fontSize: 16, fontWeight: 600, color: C.texte2}}>{a.nom}</div>
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: IW / 2,
          bottom: 4,
          transform: `translateX(-50%) scale(${mix(0.8, 1, prog(f, 74, 84))})`,
          opacity: prog(f, 74, 84),
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 18px',
          borderRadius: 30,
          background: 'rgba(42,123,34,0.25)',
          border: `1px solid ${C.vertClair}`,
          fontFamily: F.texte,
          fontWeight: 600,
          fontSize: 17,
          color: C.texte,
          whiteSpace: 'nowrap',
        }}
      >
        <IcCheck couleur={C.vertClair} taille={22} /> Partagé avec toute l’équipe
      </div>
    </div>
  );
};

const ILLUS = {import: Import, modele: Modele, tdb: TdB, dax: Dax, pub: Publication};

/* ------------------------------------------------------------ SCÈNE */
const ModuleVue: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const V = height > width;
  const m = MODULES[i];
  const Illus = ILLUS[m.comp];
  const entree = prog(f, 0, 16, easeOut);
  const sortie = i < 4 ? prog(f, DUREE_MODULE - 8, DUREE_MODULE, easeIn) : prog(f, DUREE_MODULE - 10, DUREE_MODULE, easeIn);
  const echelleIllus = V ? (width * 0.94) / IW : Math.min((width * 0.56) / IW, (height * 0.8) / IH);
  const derive = Math.sin(f / 30) * 2;
  return (
    <AbsoluteFill>
      {/* Illustration */}
      <AbsoluteFill
        style={{
          perspective: 1800,
          alignItems: V ? 'center' : 'flex-end',
          justifyContent: 'center',
          paddingRight: V ? 0 : width * 0.06,
          paddingTop: V ? 640 : 0,
          paddingBottom: V ? 60 : 0,
        }}
      >
        <div
          style={{
            width: IW,
            height: IH,
            transform: `translateX(${(1 - entree) * 260 - sortie * 260}px) rotateY(${V ? 0 : -8 + derive}deg) rotateX(${V ? 6 : 3}deg) scale(${echelleIllus * (0.94 + 0.06 * entree)})`,
            transformOrigin: V ? '50% 50%' : '100% 50%',
            opacity: entree * (1 - sortie),
            filter: `blur(${(1 - entree) * 12 + sortie * 12}px)`,
          }}
        >
          <Illus />
        </div>
      </AbsoluteFill>
      {/* Titre du module */}
      <AbsoluteFill
        style={{
          justifyContent: V ? 'flex-start' : 'center',
          paddingLeft: V ? 80 : width * 0.07,
          paddingTop: V ? 200 : 0,
          opacity: 1 - sortie,
          transform: `translateX(${-sortie * 60}px)`,
        }}
      >
        <LigneMasquee debut={2} duree={14} direction="gauche">
          <div style={{fontFamily: F.mono, fontWeight: 600, fontSize: V ? 34 : 26, letterSpacing: 4, color: C.orangeClair}}>
            MODULE {m.n} <span style={{color: C.discret}}>/ 05</span>
          </div>
        </LigneMasquee>
        <div style={{height: 18}} />
        {m.titre.split('\n').map((l, k) => (
          <LigneMasquee key={k} debut={5 + k * 4} duree={18}>
            <div
              style={{
                fontFamily: F.titre,
                fontWeight: 800,
                fontSize: V ? 82 : 66,
                lineHeight: 1.08,
                color: C.texte,
                letterSpacing: -1,
                paddingBottom: 4,
              }}
            >
              {l}
            </div>
          </LigneMasquee>
        ))}
        <div style={{display: 'flex', gap: 10, marginTop: 34}}>
          {MODULES.map((_, k) => (
            <div key={k} style={{width: V ? 90 : 64, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
              <div
                style={{
                  height: '100%',
                  width: `${k < i ? 100 : k === i ? prog(f, 4, DUREE_MODULE - 6) * 100 : 0}%`,
                  background: k === i ? `linear-gradient(90deg, ${C.orange}, ${C.orangeClair})` : C.vertClair,
                }}
              />
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const S3Modules: React.FC = () => {
  const f = useCurrentFrame();
  const fin = sec(TL.scenes.s3_programme[1] - TL.scenes.s3_programme[0]);
  return (
    <AbsoluteFill>
      <Fond intensite={0.9} />
      <Particules n={45} graine="s3" opacite={0.7} />
      {MODULES.map((_, i) => (
        <Sequence key={i} from={i * DUREE_MODULE} durationInFrames={DUREE_MODULE} layout="none">
          <ModuleVue i={i} />
        </Sequence>
      ))}
      {[1, 2, 3, 4].map((i) => (
        <Trainee key={i} debut={i * DUREE_MODULE - 7} duree={14} y={`${30 + i * 10}%`} couleur={i % 2 ? C.orangeClair : C.vertClair} />
      ))}
      <Trainee debut={fin - 10} duree={14} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [0, 8], [0.7, 0], clamp)}} />
    </AbsoluteFill>
  );
};
