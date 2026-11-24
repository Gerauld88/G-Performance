import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prog} from './anim';

/**
 * Révélation mot par mot : flou → net, montée, resserrement.
 * Les segments {texte, style} permettent de colorer certains mots.
 */
export const MotsReveles: React.FC<{
  segments: {t: string; style?: React.CSSProperties}[];
  debut: number;
  ecart?: number;
  duree?: number;
  style?: React.CSSProperties;
  sortie?: number; // frame de début de sortie
}> = ({segments, debut, ecart = 4, duree = 18, style, sortie}) => {
  const f = useCurrentFrame();
  let idx = 0;
  const s = sortie !== undefined ? prog(f, sortie, sortie + 14) : 0;
  return (
    <div style={{...style, opacity: 1 - s, filter: s > 0 ? `blur(${s * 12}px)` : undefined}}>
      {segments.map((seg, k) => {
        const mots = seg.t.split(/(\s+|\n)/);
        return (
          <React.Fragment key={k}>
            {mots.map((m, j) => {
              if (m === '\n') return <br key={j} />;
              if (/^\s+$/.test(m)) return <span key={j}> </span>;
              const i = idx++;
              const p = prog(f, debut + i * ecart, debut + i * ecart + duree);
              return (
                <span
                  key={j}
                  style={{
                    display: 'inline-block',
                    opacity: p,
                    transform: `translateY(${(1 - p) * 0.45}em) scale(${0.96 + 0.04 * p})`,
                    ...seg.style,
                    filter: `blur(${(1 - p) * 14}px) ${seg.style?.filter ?? ''}`,
                  }}
                >
                  {m}
                </span>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Ligne révélée par un masque glissant (effet « wipe » + bord lumineux). */
export const LigneMasquee: React.FC<{
  debut: number;
  duree?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  direction?: 'haut' | 'gauche';
}> = ({debut, duree = 20, children, style, direction = 'haut'}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut, debut + duree);
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div
        style={{
          transform: direction === 'haut' ? `translateY(${(1 - p) * 105}%)` : `translateX(${(p - 1) * 40}px)`,
          opacity: direction === 'gauche' ? p : 1,
          clipPath: direction === 'gauche' ? `inset(0 ${(1 - p) * 100}% 0 0)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
