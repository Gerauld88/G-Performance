import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {easeInOut, nf, prog} from './anim';

export const Panneau: React.FC<{
  style?: React.CSSProperties;
  titre?: string;
  children?: React.ReactNode;
  apparition?: number;
  lueur?: string;
}> = ({style, titre, children, apparition, lueur}) => {
  const f = useCurrentFrame();
  const p = apparition === undefined ? 1 : prog(f, apparition, apparition + 16);
  return (
    <div
      style={{
        position: 'absolute',
        background: C.panneau,
        border: `1px solid ${C.trait}`,
        borderRadius: 14,
        boxShadow: `0 18px 50px rgba(0,0,0,0.45)${lueur ? `, 0 0 40px ${lueur}` : ''}, inset 0 1px 0 rgba(255,255,255,0.05)`,
        padding: 18,
        overflow: 'hidden',
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px) scale(${0.97 + 0.03 * p})`,
        ...style,
      }}
    >
      {titre && (
        <div style={{fontFamily: F.texte, fontWeight: 600, fontSize: 15, color: C.texte2, marginBottom: 10, letterSpacing: 0.2}}>
          {titre}
        </div>
      )}
      {children}
    </div>
  );
};

/** Carte KPI avec compteur animé. */
export const CarteKPI: React.FC<{
  label: string;
  valeur: number;
  dec?: number;
  suffixe?: string;
  prefixe?: string;
  delta: string;
  debut: number;
  couleur?: string;
  style?: React.CSSProperties;
  taille?: number;
}> = ({label, valeur, dec = 0, suffixe = '', prefixe = '', delta, debut, couleur = C.orangeClair, style, taille = 40}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut + 4, debut + 40, easeInOut);
  return (
    <Panneau apparition={debut} style={style}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: couleur}} />
      <div style={{fontFamily: F.texte, fontSize: 15, color: C.texte2, fontWeight: 500}}>{label}</div>
      <div
        style={{
          fontFamily: F.titre,
          fontWeight: 800,
          fontSize: taille,
          color: C.texte,
          marginTop: 6,
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {prefixe}
        {nf(valeur * p, dec)}
        <span style={{fontSize: taille * 0.5, color: C.texte2, marginLeft: 6}}>{suffixe}</span>
      </div>
      <div
        style={{
          fontFamily: F.texte,
          fontWeight: 600,
          fontSize: 15,
          color: C.vertClair,
          marginTop: 4,
          opacity: prog(f, debut + 30, debut + 42),
        }}
      >
        ▲ {delta}
      </div>
    </Panneau>
  );
};

/** Courbe qui se trace + aire dégradée + point final pulsant. */
export const Courbe: React.FC<{
  w: number;
  h: number;
  donnees: number[];
  ref2?: number[];
  debut: number;
  duree?: number;
  couleur?: string;
  etiquettes?: string[];
  id: string;
}> = ({w, h, donnees, ref2, debut, duree = 50, couleur = C.orangeClair, etiquettes, id}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut, debut + duree, easeInOut);
  const max = Math.max(...donnees, ...(ref2 ?? [])) * 1.1;
  const pad = etiquettes ? 22 : 4;
  const pts = (d: number[]) =>
    d.map((v, i) => [(i / (d.length - 1)) * w, (h - pad) - (v / max) * (h - pad - 8)] as const);
  const chemin = (P: readonly (readonly [number, number])[]) =>
    P.map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [x0, y0] = P[i - 1];
      const cx = (x0 + x) / 2;
      return `C${cx},${y0} ${cx},${y} ${x},${y}`;
    }).join(' ');
  const P = pts(donnees);
  const L = 3000;
  const dernier = P[Math.max(0, Math.min(P.length - 1, Math.floor(p * (P.length - 1))))];
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id={`aire-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={couleur} stopOpacity={0.35} />
          <stop offset="100%" stopColor={couleur} stopOpacity={0} />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x={0} y={-20} width={w * p} height={h + 40} />
        </clipPath>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={0} x2={w} y1={(h - pad) * g} y2={(h - pad) * g} stroke={C.trait} strokeWidth={1} />
      ))}
      {ref2 && (
        <path
          d={chemin(pts(ref2))}
          fill="none"
          stroke={C.discret}
          strokeWidth={2}
          strokeDasharray="6 6"
          opacity={0.7 * prog(f, debut, debut + 15)}
        />
      )}
      <path d={`${chemin(P)} L${w},${h - pad} L0,${h - pad} Z`} fill={`url(#aire-${id})`} clipPath={`url(#clip-${id})`} />
      <path
        d={chemin(P)}
        fill="none"
        stroke={couleur}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={L}
        strokeDashoffset={L * (1 - p)}
        style={{filter: `drop-shadow(0 0 6px ${couleur})`}}
      />
      {p > 0.02 && (
        <>
          <circle cx={dernier[0]} cy={dernier[1]} r={6} fill="#fff" />
          <circle
            cx={dernier[0]}
            cy={dernier[1]}
            r={6 + 10 * ((f % 30) / 30)}
            fill="none"
            stroke={couleur}
            strokeWidth={2}
            opacity={1 - (f % 30) / 30}
          />
        </>
      )}
      {etiquettes?.map((e, i) => (
        <text
          key={e + i}
          x={(i / (etiquettes.length - 1)) * w}
          y={h - 2}
          fill={C.discret}
          fontSize={12}
          fontFamily={F.texte}
          textAnchor="middle"
        >
          {e}
        </text>
      ))}
    </svg>
  );
};

/** Histogramme qui pousse (décalage par barre). */
export const Barres: React.FC<{
  w: number;
  h: number;
  donnees: number[];
  etiquettes?: string[];
  debut: number;
  couleur?: string;
  accent?: number;
  horizontal?: boolean;
}> = ({w, h, donnees, etiquettes, debut, couleur = C.vertClair, accent, horizontal}) => {
  const f = useCurrentFrame();
  const max = Math.max(...donnees);
  if (horizontal) {
    const bh = h / donnees.length;
    return (
      <div style={{width: w, height: h, position: 'relative'}}>
        {donnees.map((v, i) => {
          const p = prog(f, debut + i * 4, debut + i * 4 + 26);
          return (
            <div key={i} style={{position: 'absolute', top: i * bh, left: 0, width: w, height: bh, display: 'flex', alignItems: 'center'}}>
              <div style={{width: 120, fontFamily: F.texte, fontSize: 14, color: C.texte2, flexShrink: 0}}>{etiquettes?.[i]}</div>
              <div
                style={{
                  height: bh * 0.56,
                  width: (w - 180) * (v / max) * p,
                  borderRadius: 4,
                  background: i === accent ? `linear-gradient(90deg, ${C.orange}, ${C.orangeClair})` : `linear-gradient(90deg, ${C.vert}, ${couleur})`,
                  boxShadow: i === accent ? `0 0 16px ${C.orangeLueur}` : undefined,
                }}
              />
              <div style={{marginLeft: 8, fontFamily: F.texte, fontWeight: 600, fontSize: 14, color: C.texte, opacity: p}}>
                {nf(v * p, 0)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  const bw = w / donnees.length;
  return (
    <div style={{width: w, height: h, position: 'relative'}}>
      {donnees.map((v, i) => {
        const p = prog(f, debut + i * 3, debut + i * 3 + 24);
        const hh = (h - (etiquettes ? 22 : 0)) * (v / max) * p;
        return (
          <div key={i}>
            <div
              style={{
                position: 'absolute',
                left: i * bw + bw * 0.18,
                width: bw * 0.64,
                bottom: etiquettes ? 22 : 0,
                height: hh,
                borderRadius: '4px 4px 0 0',
                background:
                  i === accent
                    ? `linear-gradient(0deg, ${C.orange}, ${C.orangeClair})`
                    : `linear-gradient(0deg, ${C.vert}, ${couleur})`,
                boxShadow: i === accent ? `0 0 18px ${C.orangeLueur}` : undefined,
              }}
            />
            {etiquettes && (
              <div
                style={{
                  position: 'absolute',
                  left: i * bw,
                  width: bw,
                  bottom: 0,
                  textAlign: 'center',
                  fontFamily: F.texte,
                  fontSize: 12,
                  color: C.discret,
                }}
              >
                {etiquettes[i]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Anneau (donut) qui se dessine segment par segment. */
export const Anneau: React.FC<{
  taille: number;
  parts: {v: number; c: string}[];
  debut: number;
  centre?: string;
  sous?: string;
  epaisseur?: number;
}> = ({taille, parts, debut, centre, sous, epaisseur = 22}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut, debut + 40, easeInOut);
  const r = (taille - epaisseur) / 2;
  const circ = 2 * Math.PI * r;
  const tot = parts.reduce((a, b) => a + b.v, 0);
  let acc = 0;
  return (
    <div style={{position: 'relative', width: taille, height: taille}}>
      <svg width={taille} height={taille} style={{transform: 'rotate(-90deg)'}}>
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={C.gris} strokeWidth={epaisseur} opacity={0.35} />
        {parts.map((s, i) => {
          const frac = (s.v / tot) * p;
          const off = acc;
          acc += (s.v / tot) * p;
          return (
            <circle
              key={i}
              cx={taille / 2}
              cy={taille / 2}
              r={r}
              fill="none"
              stroke={s.c}
              strokeWidth={epaisseur}
              strokeDasharray={`${Math.max(0, frac * circ - 3)} ${circ}`}
              strokeDashoffset={-off * circ}
              style={{filter: i === 0 ? `drop-shadow(0 0 6px ${s.c})` : undefined}}
            />
          );
        })}
      </svg>
      {centre && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: prog(f, debut + 20, debut + 36),
          }}
        >
          <div style={{fontFamily: F.titre, fontWeight: 800, fontSize: taille * 0.2, color: C.texte}}>{centre}</div>
          {sous && <div style={{fontFamily: F.texte, fontSize: taille * 0.075, color: C.texte2}}>{sous}</div>}
        </div>
      )}
    </div>
  );
};

/** Jauge en arc. */
export const Jauge: React.FC<{taille: number; valeur: number; debut: number; label: string}> = ({taille, valeur, debut, label}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut, debut + 40, easeInOut) * valeur;
  const r = taille / 2 - 14;
  const arc = Math.PI * r;
  return (
    <div style={{position: 'relative', width: taille, height: taille / 2 + 30}}>
      <svg width={taille} height={taille / 2 + 10}>
        <path d={`M14,${taille / 2} A${r},${r} 0 0 1 ${taille - 14},${taille / 2}`} fill="none" stroke={C.gris} strokeWidth={14} strokeLinecap="round" opacity={0.4} />
        <path
          d={`M14,${taille / 2} A${r},${r} 0 0 1 ${taille - 14},${taille / 2}`}
          fill="none"
          stroke={C.vertClair}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={`${arc * p} ${arc}`}
          style={{filter: `drop-shadow(0 0 6px ${C.vertClair})`}}
        />
      </svg>
      <div style={{position: 'absolute', top: taille / 2 - 38, width: '100%', textAlign: 'center', fontFamily: F.titre, fontWeight: 800, fontSize: 30, color: C.texte}}>
        {Math.round(p * 100)} %
      </div>
      <div style={{position: 'absolute', bottom: 0, width: '100%', textAlign: 'center', fontFamily: F.texte, fontSize: 13, color: C.texte2}}>{label}</div>
    </div>
  );
};
