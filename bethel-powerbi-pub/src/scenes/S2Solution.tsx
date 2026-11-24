import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, sec, TL} from '../theme';
import {clamp, easeInOut, easeOut, mix, prog} from '../ui/anim';
import {Fond, Particules, Trainee} from '../ui/Ambiance';
import {Anneau, Barres, CarteKPI, Courbe, Jauge, Panneau} from '../ui/Graphiques';
import {LigneMasquee} from '../ui/Texte';

/**
 * SÉQUENCE 2 (6–13 s) — LA SOLUTION : POWER BI
 * L'espace se transforme en tableau de bord professionnel qui se construit en temps réel,
 * caméra 3D qui se redresse, puis apparition du titre.
 */
const DW = 1500;
const DH = 860;

const NavIcone: React.FC<{actif?: boolean}> = ({actif}) => (
  <div
    style={{
      width: 30,
      height: 30,
      borderRadius: 8,
      background: actif ? C.orange : 'rgba(255,255,255,0.07)',
      boxShadow: actif ? `0 0 14px ${C.orangeLueur}` : undefined,
      marginBottom: 16,
    }}
  />
);

export const TableauDeBord: React.FC<{d?: number}> = ({d = 0}) => {
  const f = useCurrentFrame();
  const mois = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  return (
    <div
      style={{
        width: DW,
        height: DH,
        position: 'relative',
        background: 'linear-gradient(160deg, #0E131A 0%, #090C11 100%)',
        borderRadius: 20,
        border: `1px solid rgba(255,255,255,0.12)`,
        boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 80px rgba(204,102,0,0.18)`,
        overflow: 'hidden',
      }}
    >
      {/* barre de titre */}
      <div
        style={{
          height: 54,
          borderBottom: `1px solid ${C.trait}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          gap: 14,
          fontFamily: F.texte,
          color: C.texte,
        }}
      >
        <div style={{width: 12, height: 12, borderRadius: 3, background: C.orange}} />
        <div style={{fontWeight: 700, fontSize: 17}}>Rapport · Performance commerciale 2026</div>
        <div style={{flex: 1}} />
        {['Vue d’ensemble', 'Ventes', 'Clients', 'Produits'].map((t, i) => (
          <div
            key={t}
            style={{
              fontSize: 14,
              color: i === 0 ? C.texte : C.discret,
              padding: '6px 12px',
              borderRadius: 6,
              background: i === 0 ? 'rgba(204,102,0,0.22)' : undefined,
              borderBottom: i === 0 ? `2px solid ${C.orangeClair}` : undefined,
            }}
          >
            {t}
          </div>
        ))}
      </div>
      {/* rail de navigation */}
      <div style={{position: 'absolute', left: 0, top: 54, bottom: 0, width: 62, borderRight: `1px solid ${C.trait}`, padding: '20px 16px'}}>
        <NavIcone actif />
        <NavIcone />
        <NavIcone />
        <NavIcone />
      </div>
      <div style={{position: 'absolute', left: 62, top: 54, right: 0, bottom: 0}}>
        <CarteKPI style={{left: 24, top: 22, width: 318, height: 128}} label="Chiffre d’affaires" valeur={248.6} dec={1} suffixe="M FCFA" delta="18,4 % vs 2025" debut={d + 12} />
        <CarteKPI style={{left: 362, top: 22, width: 318, height: 128}} label="Ventes réalisées" valeur={12480} delta="9,2 %" debut={d + 18} couleur={C.vertClair} />
        <CarteKPI style={{left: 700, top: 22, width: 318, height: 128}} label="Marge brute" valeur={34.7} dec={1} suffixe="%" delta="2,1 pts" debut={d + 24} />
        <CarteKPI style={{left: 1038, top: 22, width: 352, height: 128}} label="Croissance annuelle" valeur={24.3} dec={1} prefixe="+" suffixe="%" delta="objectif dépassé" debut={d + 30} couleur={C.vertClair} />
        <Panneau titre="Évolution des ventes (M FCFA) — 2026 vs 2025" apparition={d + 26} style={{left: 24, top: 172, width: 860, height: 330}}>
          <Courbe
            id="s2"
            w={820}
            h={250}
            donnees={[12, 14.5, 13.8, 16.2, 17.9, 17.1, 19.6, 21.4, 20.8, 23.5, 24.9, 26.8]}
            ref2={[10.5, 11.2, 12.1, 12.4, 13.8, 14.2, 14.9, 15.8, 16.1, 17.2, 18.4, 19.9]}
            etiquettes={mois}
            debut={d + 34}
            duree={56}
          />
          {/* info-bulle */}
          <div
            style={{
              position: 'absolute',
              right: 18,
              top: 34,
              padding: '8px 12px',
              borderRadius: 8,
              background: 'rgba(204,102,0,0.92)',
              fontFamily: F.texte,
              fontSize: 14,
              fontWeight: 600,
              color: '#fff',
              opacity: prog(f, d + 88, d + 98),
              transform: `translateY(${(1 - prog(f, d + 88, d + 98)) * 8}px)`,
            }}
          >
            Décembre : 26,8 M ▲ +34 %
          </div>
        </Panneau>
        <Panneau titre="Répartition par canal" apparition={d + 34} style={{left: 904, top: 172, width: 486, height: 330}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 8}}>
            <Anneau
              taille={230}
              debut={d + 44}
              centre="62 %"
              sous="ventes directes"
              parts={[
                {v: 62, c: C.orangeClair},
                {v: 26, c: C.vertClair},
                {v: 12, c: '#6B7684'},
              ]}
            />
            <div style={{fontFamily: F.texte, fontSize: 15, color: C.texte2, lineHeight: 2.1}}>
              {[
                ['Direct', C.orangeClair, '62 %'],
                ['Partenaires', C.vertClair, '26 %'],
                ['En ligne', '#6B7684', '12 %'],
              ].map(([n, c, v], i) => (
                <div key={n} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: prog(f, d + 60 + i * 5, d + 72 + i * 5)}}>
                  <span style={{width: 12, height: 12, borderRadius: 3, background: c}} />
                  {n} <b style={{color: C.texte, marginLeft: 6}}>{v}</b>
                </div>
              ))}
            </div>
          </div>
        </Panneau>
        <Panneau titre="Performance par ville (ventes)" apparition={d + 40} style={{left: 24, top: 522, width: 860, height: 260}}>
          <Barres
            w={820}
            h={190}
            horizontal
            debut={d + 48}
            accent={0}
            donnees={[4820, 3910, 1460, 980, 760]}
            etiquettes={['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Nkayi', 'Ouesso']}
          />
        </Panneau>
        <Panneau titre="Objectif annuel" apparition={d + 46} style={{left: 904, top: 522, width: 486, height: 260}}>
          <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', marginTop: 4}}>
            <Jauge taille={200} valeur={0.87} debut={d + 56} label="Chiffre d’affaires" />
            <div style={{width: 200}}>
              <Barres w={200} h={170} debut={d + 60} donnees={[42, 55, 48, 66, 71, 84]} etiquettes={['T1', 'T2', 'T3', 'T4', 'T5', 'T6']} accent={5} />
            </div>
          </div>
        </Panneau>
      </div>
      {/* reflet de verre */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(115deg, transparent ${mix(-30, 130, prog(f, d + 20, d + 110))}%, rgba(255,255,255,0.07) ${mix(-20, 140, prog(f, d + 20, d + 110))}%, transparent ${mix(-10, 150, prog(f, d + 20, d + 110))}%)`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export const S2Solution: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const V = height > width;
  const fTitre = sec(TL.s2_titre - TL.scenes.s2_solution[0]); // ≈ 108
  const fin = sec(TL.scenes.s2_solution[1] - TL.scenes.s2_solution[0]); // 210
  const entree = prog(f, 0, 100, easeOut);
  const recul = prog(f, fTitre - 14, fTitre + 22, easeInOut);
  const plongee = prog(f, fin - 12, fin, easeInOut); // traversée vers S3

  const echelleBase = V ? (width * 1.0) / DW : (width * 0.78) / DW;
  const echelle = echelleBase * mix(mix(0.82, 1, entree), V ? 0.92 : 0.86, recul) * (1 + plongee * 1.8);
  const rx = mix(mix(32, 9, entree), V ? 18 : 10, recul);
  const ry = mix(mix(-24, -6, entree), V ? 0 : -24, recul);
  const tx = V ? 0 : mix(0, width * 0.2, recul);
  const ty = V ? mix(40, height * 0.16, recul) : mix(30, 0, entree);

  return (
    <AbsoluteFill>
      <Fond intensite={1} />
      <Particules n={50} graine="s2" opacite={0.8} />
      <AbsoluteFill style={{perspective: 2000, alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${echelle})`,
            transformOrigin: '50% 50%',
            filter: `blur(${plongee * 10 + (1 - prog(f, 0, 12)) * 8}px)`,
            opacity: 1 - plongee * 0.6,
          }}
        >
          <TableauDeBord d={0} />
        </div>
      </AbsoluteFill>
      {/* voile latéral pour lisibilité du titre */}
      <AbsoluteFill
        style={{
          background: V
            ? 'linear-gradient(180deg, rgba(5,7,10,0.92) 0%, rgba(5,7,10,0.65) 32%, transparent 52%)'
            : 'linear-gradient(90deg, rgba(5,7,10,0.94) 0%, rgba(5,7,10,0.7) 34%, transparent 55%)',
          opacity: recul,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: V ? 'flex-start' : 'center',
          alignItems: V ? 'center' : 'flex-start',
          paddingLeft: V ? 0 : 130,
          paddingTop: V ? 210 : 0,
          textAlign: V ? 'center' : 'left',
          opacity: 1 - plongee,
        }}
      >
        <LigneMasquee debut={fTitre - 2} duree={16} direction="gauche">
          <div style={{fontFamily: F.mono, fontSize: V ? 26 : 22, letterSpacing: 6, color: C.vertClair, marginBottom: 10}}>
            BUSINESS INTELLIGENCE
          </div>
        </LigneMasquee>
        <LigneMasquee debut={fTitre} duree={22}>
          <div
            style={{
              fontFamily: F.titre,
              fontWeight: 900,
              fontSize: V ? 170 : 190,
              lineHeight: 0.95,
              letterSpacing: -4,
              background: `linear-gradient(100deg, #FFFFFF 0%, #FFE6CC 40%, ${C.orangeClair} 75%, ${C.orange} 100%)`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              filter: `drop-shadow(0 0 30px rgba(232,134,42,${0.25 + 0.25 * Math.sin(f / 8)}))`,
              paddingBottom: 6,
            }}
          >
            POWER BI
          </div>
        </LigneMasquee>
        <div
          style={{
            height: 4,
            width: interpolate(f, [fTitre + 10, fTitre + 34], [0, V ? 520 : 560], {...clamp, easing: easeOut}),
            background: `linear-gradient(90deg, ${C.orange}, ${C.vertClair})`,
            margin: V ? '18px auto 22px' : '18px 0 22px',
            boxShadow: `0 0 16px ${C.orangeLueur}`,
          }}
        />
        <LigneMasquee debut={fTitre + 14} duree={22}>
          <div
            style={{
              fontFamily: F.titre,
              fontWeight: 700,
              fontSize: V ? 50 : 46,
              letterSpacing: interpolate(f, [fTitre + 14, fTitre + 60], [10, 3], clamp),
              color: C.texte,
            }}
          >
            DE LA DONNÉE {V && <br />}À LA DÉCISION
          </div>
        </LigneMasquee>
      </AbsoluteFill>
      <Trainee debut={fTitre - 4} y={V ? '24%' : '50%'} />
    </AbsoluteFill>
  );
};
