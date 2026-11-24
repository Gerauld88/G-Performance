import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../theme';
import {clamp, easeIn, easeInOut, prog} from '../ui/anim';
import {Fond, Particules} from '../ui/Ambiance';
import {MotsReveles} from '../ui/Texte';

/**
 * SÉQUENCE 1 (0–6 s) — LE PROBLÈME
 * Des fragments de tableurs flottent dans l'espace, s'accumulent et se croisent,
 * caméra en travelling avant, puis tout converge vers un point de lumière.
 */
const N_FRAG = 46;

const chiffre = (g: string) => {
  const r = random(g);
  if (r < 0.08) return '#N/A';
  if (r < 0.14) return '—';
  return (Math.floor(random(g + 'v') * 98000) + 120).toLocaleString('fr-FR').replace(/ | /g, ' ');
};

const Fragment: React.FC<{i: number; f: number}> = ({i, f}) => {
  const type = random(`t${i}`);
  const cols = type < 0.45 ? 4 : type < 0.75 ? 2 : 1;
  const rows = type < 0.45 ? 5 : type < 0.75 ? 7 : 1;
  const tick = Math.floor(f / 3);
  if (cols === 1) {
    return (
      <div style={{fontFamily: F.mono, fontSize: 34, fontWeight: 600, color: random(`c${i}`) > 0.5 ? C.orangeClair : C.texte2}}>
        {chiffre(`s${i}-${tick % 7}`)}
      </div>
    );
  }
  const lettres = 'ABCDEFGH';
  return (
    <div
      style={{
        border: `1px solid rgba(255,255,255,0.16)`,
        background: 'rgba(14,19,25,0.72)',
        fontFamily: F.mono,
        fontSize: 15,
        color: C.texte2,
        borderRadius: 4,
        overflow: 'hidden',
      }}
    >
      <div style={{display: 'flex', background: 'rgba(42,123,34,0.35)', color: C.texte}}>
        <div style={{width: 30}} />
        {new Array(cols).fill(0).map((_, c) => (
          <div key={c} style={{width: 96, padding: '3px 8px', borderLeft: `1px solid ${C.trait}`}}>
            {lettres[(c + i) % 8]}
          </div>
        ))}
      </div>
      {new Array(rows).fill(0).map((_, r) => (
        <div key={r} style={{display: 'flex', borderTop: `1px solid ${C.trait}`}}>
          <div style={{width: 30, padding: '3px 4px', color: C.discret, fontSize: 12}}>{r + 1 + i}</div>
          {new Array(cols).fill(0).map((_, c) => {
            const g = `${i}-${r}-${c}-${(tick + r + c) % (5 + (i % 4))}`;
            const v = chiffre(g);
            const alerte = v === '#N/A';
            return (
              <div
                key={c}
                style={{
                  width: 96,
                  padding: '3px 8px',
                  borderLeft: `1px solid ${C.trait}`,
                  textAlign: 'right',
                  color: alerte ? C.orangeClair : undefined,
                }}
              >
                {v}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const S1Probleme: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const V = height > width;
  // travelling avant + légère rotation de caméra
  const camZ = interpolate(f, [0, 170], [-200, 520], {...clamp, easing: easeInOut});
  const camRY = interpolate(f, [0, 170], [-10, 8], clamp);
  const camRX = interpolate(f, [0, 170], [6, -4], clamp);
  const conv = prog(f, 118, 168, easeIn); // convergence
  const orbe = prog(f, 130, 176, easeIn);

  return (
    <AbsoluteFill>
      <Fond intensite={0.6} grille={false} />
      <Particules n={40} graine="s1" vitesse={1.4} opacite={0.7} />
      <AbsoluteFill style={{perspective: 1100, perspectiveOrigin: '50% 50%'}}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transformStyle: 'preserve-3d',
            transform: `translateZ(${camZ}px) rotateY(${camRY}deg) rotateX(${camRX}deg)`,
          }}
        >
          {new Array(N_FRAG).fill(0).map((_, i) => {
            const sx = V ? 0.75 : 1.25;
            const sy = V ? 1.25 : 0.75;
            let x = (random(`x${i}`) - 0.5) * width * 1.5 * sx;
            let y = (random(`y${i}`) - 0.5) * height * 1.3 * sy;
            let z = -random(`z${i}`) * 1900 + 200;
            // apparition progressive (accumulation)
            const app = prog(f, random(`a${i}`) * 70, random(`a${i}`) * 70 + 18);
            // dérive : les données se croisent
            const dir = random(`d${i}`) > 0.5 ? 1 : -1;
            x += dir * f * (1.2 + random(`v${i}`) * 2.5);
            y += Math.sin(f / 25 + i) * 18;
            // convergence vers le centre
            const ci = Math.min(1, conv * (1 + random(`k${i}`) * 0.6));
            x *= 1 - ci;
            y *= 1 - ci;
            z = z * (1 - ci) + -150 * ci;
            const brouillard = interpolate(z + camZ, [-1800, -400, 300, 700], [0.05, 0.9, 0.9, 0], clamp);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  transform: `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%) rotateY(${(random(`r${i}`) - 0.5) * 50 * (1 - ci)}deg) scale(${1 - ci * 0.7})`,
                  opacity: app * brouillard * (1 - prog(f, 160, 176)),
                  filter: `blur(${ci * 6}px)`,
                }}
              >
                <Fragment i={i} f={f} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* point de lumière de convergence */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            width: 40 + orbe * 900,
            height: 40 + orbe * 900,
            borderRadius: '50%',
            background: `radial-gradient(circle, #FFF4E6 0%, ${C.orangeClair} 18%, rgba(204,102,0,0.35) 45%, transparent 70%)`,
            opacity: conv,
            filter: 'blur(4px)',
            mixBlendMode: 'screen',
          }}
        />
      </AbsoluteFill>
      {/* voile pour la lisibilité du titre */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, rgba(5,7,10,0.78) 0%, rgba(5,7,10,0.35) 45%, transparent 75%)',
          opacity: prog(f, 20, 50) * (1 - conv),
        }}
      />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: V ? 70 : 120}}>
        <MotsReveles
          debut={22}
          ecart={5}
          sortie={124}
          style={{
            fontFamily: F.titre,
            fontWeight: 900,
            fontSize: V ? 92 : 98,
            lineHeight: 1.08,
            letterSpacing: -1,
            color: C.texte,
            textAlign: 'center',
            textShadow: '0 6px 40px rgba(0,0,0,0.7)',
            transform: `scale(${1 + prog(f, 22, 150) * 0.05})`,
          }}
          segments={[
            {t: V ? 'VOS DONNÉES\nCACHENT UN\n' : 'VOS DONNÉES CACHENT\nUN '},
            {
              t: V ? 'POTENTIEL\nIMMENSE.' : 'POTENTIEL IMMENSE.',
              style: {
                background: `linear-gradient(100deg, ${C.orange}, ${C.orangeClair} 60%, #FFC48A)`,
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                filter: `drop-shadow(0 0 22px ${C.orangeLueur})`,
              },
            },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
