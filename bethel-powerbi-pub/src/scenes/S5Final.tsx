import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, sec, TL} from '../theme';
import {easeInOut, easeOut, mix, nf, prog} from '../ui/anim';
import {Flash, Fond, Particules} from '../ui/Ambiance';
import {IcBulle, IcCalendrier, IcHorloge, IcPin, IcSablier, IcSalle, IcTicket} from '../ui/Icones';

/**
 * SÉQUENCE 5 (36–45 s) — LE FINAL : CONVERSION
 * Logo officiel (fichier d'origine, non modifié, présenté sur carte claire pour conserver
 * ses couleurs exactes), puis toutes les informations commerciales et l'appel à l'action.
 */
const L = (s: number) => sec(s - TL.scenes.s5_final[0]); // temps absolu (s) → frame locale

/** Logo officiel, proportions verrouillées (1502×1340 recadré des seules marges blanches). */
const Logo: React.FC<{largeur: number; f: number; brillance: number[]}> = ({largeur, f, brillance}) => {
  const ratio = 1340 / 1502;
  return (
    <div
      style={{
        width: largeur,
        padding: largeur * 0.07,
        background: '#FFFFFF',
        borderRadius: largeur * 0.09,
        boxShadow: `0 24px 70px rgba(0,0,0,0.55), 0 0 ${60 + 20 * Math.sin(f / 10)}px rgba(232,134,42,0.35)`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('logo-bethel-performances-recadre.png')}
        style={{width: '100%', height: largeur * 0.86 * ratio, objectFit: 'contain', display: 'block'}}
      />
      {brillance.map((b, k) => {
        const t = (f - b) / 22;
        if (t < 0 || t > 1) return null;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              top: -20,
              bottom: -20,
              width: '35%',
              left: `${mix(-50, 130, t)}%`,
              background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.0) 20%, rgba(255,240,220,0.75) 50%, transparent 80%)',
              transform: 'skewX(-18deg)',
              mixBlendMode: 'overlay',
            }}
          />
        );
      })}
    </div>
  );
};

const Apparait: React.FC<{d: number; children: React.ReactNode; style?: React.CSSProperties; de?: 'bas' | 'gauche' | 'echelle'}> = ({
  d,
  children,
  style,
  de = 'bas',
}) => {
  const f = useCurrentFrame();
  const p = prog(f, d, d + 18, easeOut);
  const tr = de === 'bas' ? `translateY(${(1 - p) * 30}px)` : de === 'gauche' ? `translateX(${(1 - p) * -40}px)` : `scale(${0.85 + 0.15 * p})`;
  return <div style={{opacity: p, transform: tr, filter: `blur(${(1 - p) * 8}px)`, ...style}}>{children}</div>;
};

const CarteInfo: React.FC<{
  d: number;
  titre: string;
  lignes: {Ic: React.FC<{taille?: number; couleur?: string}>; t: React.ReactNode; grand?: boolean}[];
  couleur: string;
  V: boolean;
  style?: React.CSSProperties;
}> = ({d, titre, lignes, couleur, V, style}) => (
  <Apparait d={d} style={style}>
    <div
      style={{
        background: 'rgba(16,21,28,0.82)',
        border: `1px solid rgba(255,255,255,0.1)`,
        borderTop: `4px solid ${couleur}`,
        borderRadius: 16,
        padding: V ? '24px 30px' : '22px 26px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{fontFamily: F.mono, fontSize: V ? 22 : 17, letterSpacing: 4, color: C.texte2, marginBottom: V ? 12 : 10}}>{titre}</div>
      {lignes.map(({Ic, t, grand}, k) => (
        <div key={k} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: k ? (V ? 10 : 8) : 0}}>
          <Ic taille={V ? 36 : 30} couleur={couleur} />
          <div style={{fontFamily: F.titre, fontWeight: grand ? 900 : 800, fontSize: grand ? (V ? 52 : 40) : V ? 42 : 28, color: C.texte, whiteSpace: 'nowrap'}}>
            {t}
          </div>
        </div>
      ))}
    </div>
  </Apparait>
);

export const S5Final: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const V = height > width;
  const fCta = L(TL.s5_cta);
  const fSig = L(TL.s5_signature);
  const fHit = L(TL.s5_final_hit);
  const prix = prog(f, 56, 80, easeInOut) * 25000;
  const pouls = f > 70 ? 1 + 0.04 * Math.sin((f - 70) / 4) : 1;
  const final = prog(f, fHit, fHit + 10, easeOut);
  const zoomGlobal = 1 + 0.015 * prog(f, 0, 270) + 0.02 * Math.sin(Math.min(1, final) * Math.PI);

  const cartes = [
    {
      d: 26,
      titre: 'DATES & HORAIRES',
      couleur: C.orangeClair,
      lignes: [
        {Ic: IcCalendrier, t: '3 AU 8 DÉCEMBRE 2026', grand: false},
        {Ic: IcHorloge, t: '18H00 – 20H00'},
      ],
    },
    {
      d: 38,
      titre: 'FORMAT',
      couleur: C.vertClair,
      lignes: [
        {Ic: IcSablier, t: '10 HEURES DE FORMATION'},
        {Ic: IcSalle, t: 'PRÉSENTIEL'},
      ],
    },
  ];

  return (
    <AbsoluteFill>
      <Fond intensite={1.1} />
      <Particules n={70} graine="s5" vitesse={0.8} />
      {/* onde de choc d'ouverture */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {[0, 6].map((k) => {
          const t = prog(f, k, k + 34, easeOut);
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                width: t * width * 1.6,
                height: t * width * 1.6,
                borderRadius: '50%',
                border: `${3 - k / 3}px solid ${k ? C.vertClair : C.orangeClair}`,
                opacity: (1 - t) * 0.8,
                boxShadow: `0 0 40px ${C.orangeLueur}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${zoomGlobal})`}}>
        {/* LOGO */}
        <AbsoluteFill style={{alignItems: 'center', paddingTop: V ? 120 : 48}}>
          <div
            style={{
              transform: `scale(${mix(0.7, 1, prog(f, 4, 30, easeOut))}) translateY(${(1 - prog(f, 4, 30, easeOut)) * 30}px)`,
              opacity: prog(f, 4, 20),
              filter: `blur(${(1 - prog(f, 4, 24)) * 14}px)`,
            }}
          >
            <Logo largeur={V ? 330 : 230} f={f} brillance={[30, fHit + 2]} />
          </div>
        </AbsoluteFill>
        {/* CONTENU */}
        <AbsoluteFill
          style={{
            alignItems: 'center',
            paddingTop: V ? 520 : 318,
            paddingLeft: V ? 60 : 120,
            paddingRight: V ? 60 : 120,
          }}
        >
          <Apparait d={14} de="echelle">
            <div
              style={{
                fontFamily: F.titre,
                fontWeight: 900,
                fontSize: V ? 82 : 86,
                letterSpacing: -1,
                color: C.texte,
                textAlign: 'center',
                lineHeight: 1,
              }}
            >
              FORMATION{V ? <br /> : ' '}
              <span
                style={{
                  background: `linear-gradient(100deg, ${C.orange}, ${C.orangeClair} 60%, #FFC48A)`,
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                POWER BI
              </span>
            </div>
          </Apparait>
          <div
            style={{
              display: 'flex',
              flexDirection: V ? 'column' : 'row',
              gap: V ? 22 : 24,
              marginTop: V ? 44 : 40,
              width: '100%',
              justifyContent: 'center',
            }}
          >
            {cartes.map((c) => (
              <CarteInfo key={c.titre} {...c} V={V} style={{flex: V ? undefined : 1}} />
            ))}
            <Apparait d={50} style={{flex: V ? undefined : 1}}>
              <div
                style={{
                  background: 'linear-gradient(160deg, rgba(204,102,0,0.28), rgba(16,21,28,0.86) 60%)',
                  border: `1px solid rgba(232,134,42,0.5)`,
                  borderTop: `4px solid ${C.orangeClair}`,
                  borderRadius: 16,
                  padding: V ? '22px 30px' : '18px 26px',
                  boxShadow: `0 20px 50px rgba(0,0,0,0.45), 0 0 40px rgba(204,102,0,0.18)`,
                  height: '100%',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: V ? 'row' : 'column',
                  alignItems: V ? 'center' : 'flex-start',
                  justifyContent: V ? 'space-between' : 'flex-start',
                }}
              >
                <div>
                  <div style={{fontFamily: F.mono, fontSize: V ? 22 : 17, letterSpacing: 4, color: C.texte2}}>TARIF</div>
                  <div
                    style={{
                      fontFamily: F.titre,
                      fontWeight: 900,
                      fontSize: V ? 76 : 54,
                      color: C.orangeClair,
                      lineHeight: 1.05,
                      whiteSpace: 'nowrap',
                      textShadow: `0 0 24px ${C.orangeLueur}`,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {nf(Math.round(prix / 100) * 100)} <span style={{fontSize: V ? 40 : 30}}>FCFA</span>
                  </div>
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    marginTop: V ? 0 : 8,
                    padding: V ? '12px 18px' : '8px 14px',
                    borderRadius: 30,
                    background: C.vert,
                    color: '#fff',
                    fontFamily: F.titre,
                    fontWeight: 800,
                    fontSize: V ? 26 : 20,
                    whiteSpace: 'nowrap',
                    transform: `scale(${pouls * mix(0.6, 1, prog(f, 66, 78, easeOut))})`,
                    opacity: prog(f, 66, 74),
                    boxShadow: `0 0 ${18 + 10 * Math.sin(f / 4)}px ${C.vertLueur}`,
                  }}
                >
                  <IcTicket taille={V ? 30 : 24} couleur="#fff" /> 10 PLACES UNIQUEMENT
                </div>
              </div>
            </Apparait>
          </div>
          {/* contact */}
          <div
            style={{
              display: 'flex',
              flexDirection: V ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: V ? 18 : 50,
              marginTop: V ? 40 : 42,
            }}
          >
            <Apparait d={78} de="gauche">
              <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.texte, fontWeight: 600, fontSize: V ? 34 : 32, color: C.texte}}>
                <IcPin taille={V ? 40 : 36} couleur={C.orangeClair} />
                127 Rue Laguet, Moungali, Brazzaville
              </div>
            </Apparait>
            <Apparait d={90} de="gauche">
              <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.titre, fontWeight: 800, fontSize: V ? 50 : 46, color: C.texte, whiteSpace: 'nowrap'}}>
                <span
                  style={{
                    width: V ? 58 : 54,
                    height: V ? 58 : 54,
                    borderRadius: '50%',
                    background: C.vertTexte,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 20px ${C.vertLueur}`,
                  }}
                >
                  <IcBulle taille={V ? 34 : 28} couleur="#fff" />
                </span>
                <span style={{fontFamily: F.texte, fontWeight: 600, fontSize: V ? 30 : 24, color: C.texte2}}>WhatsApp</span>
                +242 05 377 90 64
              </div>
            </Apparait>
          </div>
          {/* appel à l'action */}
          <Apparait d={fCta} de="echelle" style={{marginTop: V ? 50 : 44}}>
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: V ? '28px 34px' : '26px 70px',
                borderRadius: 60,
                background: `linear-gradient(100deg, ${C.orange}, ${C.orangeClair} 55%, ${C.orange})`,
                boxShadow: `0 16px 50px rgba(204,102,0,0.5), 0 0 ${30 + 14 * Math.sin(f / 6)}px rgba(232,134,42,0.55)`,
                fontFamily: F.titre,
                fontWeight: 900,
                fontSize: V ? 40 : 48,
                color: '#fff',
                letterSpacing: 0.5,
                whiteSpace: 'nowrap',
                transform: `scale(${1 + 0.025 * Math.sin((f - fCta) / 5) * prog(f, fCta + 18, fCta + 24)})`,
              }}
            >
              RÉSERVEZ VOTRE PLACE MAINTENANT !
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  width: '22%',
                  left: `${mix(-30, 130, ((f - fCta + 10) % 45) / 45)}%`,
                  background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)',
                  transform: 'skewX(-20deg)',
                }}
              />
            </div>
          </Apparait>
        </AbsoluteFill>
        {/* signature */}
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: V ? 130 : 40}}>
          <Apparait d={fSig}>
            <div style={{textAlign: 'center', fontFamily: F.titre, fontSize: V ? 40 : 30, color: C.texte, lineHeight: 1.35}}>
              <span style={{fontWeight: 900, color: C.orangeClair}}>BETHEL</span>{' '}
              <span style={{fontWeight: 900, color: C.vertClair}}>PERFORMANCES</span>
              {V ? <br /> : <span style={{color: C.discret}}> — </span>}
              <span style={{fontWeight: 600, fontStyle: 'italic'}}>Transformez vos données en décisions.</span>
            </div>
          </Apparait>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* éclats finaux */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {f >= fHit &&
          new Array(36).fill(0).map((_, i) => {
            const t = prog(f, fHit, fHit + 26, easeOut);
            const a = random(`e${i}`) * Math.PI * 2;
            const r = t * (250 + random(`r${i}`) * 500);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: width / 2 + Math.cos(a) * r,
                  top: (V ? 330 : 165) + Math.sin(a) * r,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: i % 2 ? C.orangeClair : C.vertClair,
                  boxShadow: `0 0 12px ${i % 2 ? C.orangeClair : C.vertClair}`,
                  opacity: 1 - t,
                }}
              />
            );
          })}
      </AbsoluteFill>
      <Flash debut={0} duree={16} pic={0.95} />
      <Flash debut={fHit} duree={14} pic={0.35} />
    </AbsoluteFill>
  );
};
