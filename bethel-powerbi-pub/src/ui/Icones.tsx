import React from 'react';

type P = {taille?: number; couleur?: string; style?: React.CSSProperties};

const Base: React.FC<P & {children: React.ReactNode}> = ({taille = 28, couleur = 'currentColor', style, children}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={couleur} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {children}
  </svg>
);

export const IcCalendrier: React.FC<P> = (p) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </Base>
);
export const IcHorloge: React.FC<P> = (p) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Base>
);
export const IcSablier: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9" />
  </Base>
);
export const IcSalle: React.FC<P> = (p) => (
  <Base {...p}>
    <circle cx="9" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5" />
  </Base>
);
export const IcTicket: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" />
    <path d="M13 6v12" strokeDasharray="2 2" />
  </Base>
);
export const IcPin: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Base>
);
export const IcTelephone: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M4 4.5C4 4 4.5 3.5 5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 7.7 7.7l1.3-2 4 1.5v3c0 .5-.5 1-1 1C10.6 20 4 13.4 4 4.5z" />
  </Base>
);
export const IcBulle: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-1.8-.9-.9.9a4 4 0 0 1-2.2-2.2l.9-.9-.9-1.8z" />
  </Base>
);
export const IcCheck: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Base>
);
export const IcCible: React.FC<P> = (p) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" />
  </Base>
);
export const IcNuage: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 18z" />
    <path d="M12 15V10M9.8 12l2.2-2.2 2.2 2.2" />
  </Base>
);
export const IcFichier: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
    <path d="M14 3v5h5" />
  </Base>
);
export const IcEcran: React.FC<P> = (p) => (
  <Base {...p}>
    <rect x="3" y="4" width="18" height="12" rx="1.5" />
    <path d="M8 20h8M12 16v4" />
  </Base>
);
export const IcLivre: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" />
    <path d="M4 20a2 2 0 0 0 2 1h13v-3" />
    <path d="M9 8h6" />
  </Base>
);
