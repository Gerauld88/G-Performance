import {Easing, interpolate} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1); // expo-out « premium »
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** 0→1 entre f0 et f1 avec une courbe douce. */
export const prog = (f: number, f0: number, f1: number, ease = easeOut) =>
  interpolate(f, [f0, f1], [0, 1], {...clamp, easing: ease});

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Formatage nombre français : 12 480 / 248,6 */
export const nf = (v: number, dec = 0) =>
  v
    .toFixed(dec)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
