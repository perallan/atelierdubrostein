import { fileURLToPath } from 'node:url';

export default {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.js'],
  staticDirs: ['../public'],
  storySorts: [{
    method: 'alphabetical',
    order: ['Start', '01 Grunnlag', ['01 Farger', '02 Typografi', '03 Tilgjengelighet', '04 Logo og ikoner', '05 Spacing og layout', '06 Bilder og dokumentasjon', '07 Språk og tone', '08 Semantiske tokens'], '02 Komponenter', ['01 Lenker og knapper', '02 FAQ og størrelsesguide'], '03 Mønstre', ['01 Header', '02 Tilbakemelding', '03 Bevegelse'], '04 Arbeidsmåte', ['01 Bygg en side', '02 Referanseside', '03 Status og endringslogg']],
  }],
  framework: '@storybook/html-vite',
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    // The same export works at /design/ and at the local Storybook root.
    config.base = './';
    config.server = {
      ...config.server,
      fs: { ...config.server?.fs, allow: [fileURLToPath(new URL('../../', import.meta.url))] },
    };
    return config;
  },
};
