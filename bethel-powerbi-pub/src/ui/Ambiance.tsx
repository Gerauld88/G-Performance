import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';

/** Fond sombre premium : dégradé, halos de marque qui dérivent, grille en perspective. */
export const Fond: React.FC<{intensite?: number; grille?: boolean; teinte?: 'orange' | 'vert' | 'mix'}> = ({
  intensite = 1,
  grille = true,
  teinte = 'mix',
}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const a = f / 30;
  const o1 = teinte === 'vert' ? C.vertLueur : C.orangeLueur;
  const o2 = teinte === 'orange' ? C.orangeLueur : C.vertLueur;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${C.fond2} 0%, ${C.fond} 70%)`}}>
      <AbsoluteFill
        style={{
          opacity: 0.5 * intensite,
          background: `radial-gradient(circle at ${30 + 8 * Math.sin(a * 0.35)}% ${35 + 6 * Math.cos(a * 0.3)}%, ${o1} 0%, transparent 38%),
                       radial-gradient(circle at ${72 + 7 * Math.cos(a * 0.28)}% ${68 + 6 * Math.sin(a * 0.33)}%, ${o2} 0%, transparent 36%)`,
          filter: 'blur(40px)',
        }}
      />
      {grille && (
        <div
          style={{
            position: 'absolute',
            left: -width * 0.5,
            width: width * 2,
            height: height * 0.9,
            bottom: -height * 0.25,
            transform: 'perspective(900px) rotateX(72deg)',
            transformOrigin: '50% 0%',
            backgroundImage: `linear-gradient(${C.trait} 1px, transparent 1px), linear-gradient(90deg, ${C.trait} 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
            backgroundPosition: `0px ${(f * 1.6) % 80}px`,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 30%, black 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 30%, black 60%, transparent 100%)',
            opacity: 0.55 * intensite,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** Particules lumineuses avec parallaxe de profondeur. */
export const Particules: React.FC<{n?: number; graine?: string; vitesse?: number; opacite?: number}> = ({
  n = 60,
  graine = 'p',
  vitesse = 1,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const z = random(`${graine}z${i}`); // 0 = loin, 1 = proche
        const x0 = random(`${graine}x${i}`) * width;
        const y0 = random(`${graine}y${i}`) * height;
        const v = (0.25 + z * 1.4) * vitesse;
        const y = (((y0 - f * v) % height) + height) % height;
        const x = x0 + Math.sin(f / 40 + i) * 12 * z;
        const s = 1.5 + z * 4.5;
        const scint = 0.45 + 0.55 * Math.abs(Math.sin(f / (14 + i % 9) + i));
        const coul = i % 3 === 0 ? C.vertClair : C.orangeClair;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: coul,
              boxShadow: `0 0 ${6 + z * 14}px ${coul}`,
              opacity: (0.15 + z * 0.6) * scint * opacite,
              filter: z < 0.3 ? 'blur(1.5px)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Grain pellicule + vignette (finition cinéma). */
export const Finition: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}}
      />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%">
          <filter id={`grain`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Flash lumineux de transition (blanc chaud). */
export const Flash: React.FC<{debut: number; duree?: number; pic?: number; couleur?: string}> = ({
  debut,
  duree = 14,
  pic = 1,
  couleur = '#FFE9D2',
}) => {
  const f = useCurrentFrame();
  const t = (f - debut) / duree;
  if (t < -0.5 || t > 1) return null;
  const o = t < 0 ? (t + 0.5) * 2 : Math.pow(1 - t, 2.2);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, ${couleur} 0%, rgba(232,134,42,0.6) 45%, rgba(5,7,10,0) 100%)`,
        opacity: Math.max(0, o) * pic,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
};

/** Traînée lumineuse anamorphique horizontale. */
export const Trainee: React.FC<{debut: number; duree?: number; y?: string; couleur?: string}> = ({
  debut,
  duree = 16,
  y = '50%',
  couleur = C.orangeClair,
}) => {
  const f = useCurrentFrame();
  const t = (f - debut) / duree;
  if (t < 0 || t > 1) return null;
  const x = -60 + t * 220;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: `${x}%`,
        width: '70%',
        height: 6,
        marginTop: -3,
        background: `linear-gradient(90deg, transparent, ${couleur}, #fff, ${couleur}, transparent)`,
        filter: 'blur(3px)',
        boxShadow: `0 0 60px 18px ${couleur}`,
        opacity: Math.sin(t * Math.PI),
        mixBlendMode: 'screen',
      }}
    />
  );
};
