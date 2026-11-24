import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {C, sec, TL} from './theme';
import {Finition, Flash} from './ui/Ambiance';
import {S1Probleme} from './scenes/S1Probleme';
import {S2Solution} from './scenes/S2Solution';
import {S3Modules} from './scenes/S3Modules';
import {S4Promesse} from './scenes/S4Promesse';
import {S5Final} from './scenes/S5Final';

const S = TL.scenes;
const de = (s: [number, number] | number[]) => ({from: sec(s[0]), durationInFrames: sec(s[1] - s[0])});

/** Montage principal (identique pour le 16:9 et le 9:16 : chaque scène s'adapte au format). */
export const Pub: React.FC = () => (
  <AbsoluteFill style={{background: C.fond}}>
    <Sequence {...de(S.s1_probleme)} name="1 · Le problème">
      <S1Probleme />
    </Sequence>
    <Sequence {...de(S.s2_solution)} name="2 · Power BI">
      <S2Solution />
    </Sequence>
    <Sequence {...de(S.s3_programme)} name="3 · Programme">
      <S3Modules />
    </Sequence>
    <Sequence {...de(S.s4_promesse)} name="4 · Promesse">
      <S4Promesse />
    </Sequence>
    <Sequence {...de(S.s5_final)} name="5 · Final">
      <S5Final />
    </Sequence>
    {/* transition S1 → S2 : flash de la convergence */}
    <Flash debut={sec(S.s2_solution[0]) - 4} duree={18} pic={1} />
    <Finition />
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>
);
