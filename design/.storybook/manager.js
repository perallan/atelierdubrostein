import '../../fonts/ibm-plex-sans.css';
import '../../typography.css';
import '../../leave.css';
import '../../leave.js';
import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'ATELIER DU BROSTEIN. / DESIGN',
    brandUrl: '?path=/docs/start--docs',
    brandTarget: '_self',
    fontBase: '"IBM Plex Sans", Arial, Helvetica, sans-serif',
    fontCode: 'monospace',
    colorPrimary: '#eeede7',
    colorSecondary: '#c3c2b9',
    appBg: '#101010',
    appContentBg: '#101010',
    appPreviewBg: '#101010',
    appBorderColor: '#45453f',
    appBorderRadius: 0,
    textColor: '#eeede7',
    textInverseColor: '#101010',
    barTextColor: '#b3b2aa',
    barSelectedColor: '#eeede7',
    barBg: '#171715',
    inputBg: '#1b1b18',
    inputBorder: '#77786d',
    inputTextColor: '#eeede7',
    inputBorderRadius: 0,
  }),
});
