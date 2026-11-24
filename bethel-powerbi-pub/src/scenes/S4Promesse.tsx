import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, sec, TL} from '../theme';
import {clamp, easeInOut, easeOut, prog} from '../ui/anim';
import {IcLivre, IcSablier, IcSalle, IcCible} from '../ui/Icones';

/**
 * SÉQUENCE 4 (28–36 s) — LA PROMESSE
 * Images réelles de la salle de formation (vue d'ensemble + vue formateur),
 * étalonnées, en léger travelling, avec les quatre arguments clés.
 */
type Plan = {
  fichier: string;
  texte: string;
  Ic: React.FC<{taille?: number; couleur?: string}>;
  focusV: string; // cadrage horizontal pour la version verticale
  zoom: [number, number];
  origine: string;
};

const PLANS: Plan[] = [
  {fichier: 'clips/salle_large_1.mp4', texte: 'FORMATION 100 % PRÉSENTIELLE', Ic: IcSalle, focusV: '46%', zoom: [1.04, 1.13], origine: '45% 45%'},
  {fichier: 'clips/formateur_1.mp4', texte: 'DÉBUTANT À INTERMÉDIAIRE', Ic: IcCible, focusV: '58%', zoom: [1.12, 1.04], origine: '60% 40%'},
  {fichier: 'clips/participants_pc.mp4', texte: '10 HEURES DE FORMATION', Ic: IcSablier, focusV: '38%', zoom: [1.04, 1.12], origine: '40% 55%'},
  {fichier: 'clips/formateur_2.mp4', texte: 'CAS PRATIQUES ET EXERCICES', Ic: IcLivre, focusV: '34%', zoom: [1.1, 1.03], origine: '35% 45%'},
];

const DUREE_PLAN = 60;

const VuePlan: React.FC<{p: Plan; i: number}> = ({p, i}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const V = height > width;
  const z = interpolate(f, [0, DUREE_PLAN + 8], p.zoom, clamp);
  const entree = prog(f, 0, 8);
  const carte = prog(f, 6, 22, easeOut);
  const sortieCarte = prog(f, DUREE_PLAN - 4, DUREE_PLAN + 4, easeInOut);
  return (
    <AbsoluteFill style={{opacity: entree}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo
          src={staticFile(p.fichier)}
          muted
          startFrom={6}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: V ? `${p.focusV} 50%` : '50% 50%',
            transform: `scale(${z})`,
            transformOrigin: p.origine,
          }}
        />
      </AbsoluteFill>
      {/* étalonnage final : chaud/froid de marque + vignettage + bas assombri pour le texte */}
      <AbsoluteFill style={{background: `linear-gradient(135deg, rgba(204,102,0,0.14), rgba(5,7,10,0) 45%, rgba(42,123,34,0.10))`, mixBlendMode: 'soft-light'}} />
      <AbsoluteFill
        style={{
          background: V
            ? 'linear-gradient(180deg, rgba(5,7,10,0.35) 0%, transparent 25%, transparent 50%, rgba(5,7,10,0.9) 82%)'
            : 'linear-gradient(90deg, rgba(5,7,10,0.85) 0%, rgba(5,7,10,0.35) 40%, transparent 60%), linear-gradient(0deg, rgba(5,7,10,0.6) 0%, transparent 35%)',
        }}
      />
      {/* carte texte */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: V ? 'center' : 'flex-start',
          padding: V ? '0 60px 300px' : '0 0 130px 110px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: V ? 26 : 30,
            padding: V ? '30px 36px' : '28px 40px 28px 30px',
            background: 'rgba(8,11,15,0.62)',
            backdropFilter: 'blur(14px)',
            border: `1px solid rgba(255,255,255,0.12)`,
            borderLeft: `6px solid ${i % 2 ? C.vertClair : C.orangeClair}`,
            borderRadius: 16,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            opacity: carte * (1 - sortieCarte),
            transform: `translateX(${(1 - carte) * -80}px)`,
            clipPath: `inset(0 ${(1 - carte) * 100}% 0 0 round 16px)`,
            maxWidth: V ? width - 120 : undefined,
          }}
        >
          <div
            style={{
              width: V ? 92 : 84,
              height: V ? 92 : 84,
              flexShrink: 0,
              borderRadius: 18,
              background: i % 2 ? 'rgba(42,123,34,0.3)' : 'rgba(204,102,0,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${0.6 + 0.4 * prog(f, 10, 24)})`,
            }}
          >
            <p.Ic taille={V ? 52 : 48} couleur={i % 2 ? C.vertClair : C.orangeClair} />
          </div>
          <div>
            <div style={{fontFamily: F.mono, fontSize: V ? 24 : 20, letterSpacing: 4, color: C.texte2, marginBottom: 6}}>
              0{i + 1} — 04
            </div>
            <div
              style={{
                fontFamily: F.titre,
                fontWeight: 900,
                fontSize: V ? 60 : 64,
                lineHeight: 1.05,
                color: C.texte,
                letterSpacing: -0.5,
                whiteSpace: V ? 'normal' : 'nowrap',
              }}
            >
              {p.texte}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const S4Promesse: React.FC = () => {
  const f = useCurrentFrame();
  const fin = sec(TL.scenes.s4_promesse[1] - TL.scenes.s4_promesse[0]);
  const entreeScene = prog(f, 0, 14, easeOut);
  return (
    <AbsoluteFill style={{background: C.fond}}>
      <AbsoluteFill style={{transform: `scale(${1.15 - 0.15 * entreeScene})`, filter: `blur(${(1 - entreeScene) * 14}px)`}}>
        {PLANS.map((p, i) => (
          <Sequence key={i} from={i * DUREE_PLAN} durationInFrames={i === PLANS.length - 1 ? DUREE_PLAN : DUREE_PLAN + 8} layout="none">
            <VuePlan p={p} i={i} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {/* fuites de lumière aux raccords */}
      {[1, 2, 3].map((k) => {
        const t = (f - (k * DUREE_PLAN - 5)) / 14;
        if (t < 0 || t > 1) return null;
        return (
          <AbsoluteFill
            key={k}
            style={{
              background: `radial-gradient(ellipse at ${k % 2 ? 85 : 15}% 40%, rgba(255,200,140,0.85), rgba(232,134,42,0.35) 35%, transparent 70%)`,
              opacity: Math.sin(t * Math.PI) * 0.75,
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [fin - 6, fin], [0, 0.6], clamp)}} />
    </AbsoluteFill>
  );
};
