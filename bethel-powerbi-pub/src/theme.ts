import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import timeline from './timeline.json';

export const TL = timeline;
export const FPS = timeline.fps;
export const sec = (s: number) => Math.round(s * FPS);

/**
 * Couleurs extraites du logo officiel (public/logo-bethel-performances.jpg) :
 *  - orange des barres   #CC6600
 *  - vert de la flèche   #2A7B22
 *  - vert du texte       #0A9A0A
 * Les teintes « clair » sont des éclaircissements de ces mêmes couleurs, réservés aux lueurs.
 */
export const C = {
  orange: '#CC6600',
  orangeClair: '#E8862A',
  orangeLueur: 'rgba(232,134,42,0.55)',
  vert: '#2A7B22',
  vertTexte: '#0A9A0A',
  vertClair: '#3FAE34',
  vertLueur: 'rgba(63,174,52,0.45)',
  fond: '#05070A',
  fond2: '#0B0F14',
  panneau: 'rgba(17,22,29,0.86)',
  panneauClair: 'rgba(28,34,43,0.9)',
  trait: 'rgba(255,255,255,0.09)',
  texte: '#F5F2ED',
  texte2: '#B9C0C8',
  discret: '#7D8792',
  gris: '#3A434E',
};

export const F = {
  titre: 'Montserrat, sans-serif',
  texte: 'Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
};

export const DEGRADE_ORANGE = `linear-gradient(100deg, ${C.orange} 0%, ${C.orangeClair} 55%, ${C.orange} 100%)`;
