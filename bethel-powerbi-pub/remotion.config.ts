import {Config} from '@remotion/cli/config';

// Chromium headless local (pas de téléchargement). Surchargeable : REMOTION_BROWSER=/chemin/chrome
Config.setBrowserExecutable(
  process.env.REMOTION_BROWSER ??
    '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(4);
Config.setPixelFormat('yuv420p');
Config.setChromiumOpenGlRenderer('swangle');
