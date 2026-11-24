import React from 'react';
import {Composition} from 'remotion';
import {Pub} from './Pub';
import {FPS, TL} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="PubPowerBI" component={Pub} durationInFrames={Math.round(TL.duree * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="PubPowerBIVertical" component={Pub} durationInFrames={Math.round(TL.duree * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
