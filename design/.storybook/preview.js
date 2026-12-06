import '../../tokens.css';
import '../../fonts/ibm-plex-sans.css';
import '../../typography.css';
import { create } from 'storybook/theming/create';
import '../../products/products.css';
import '../../interactions.css';
import '../../navigation.css';
import '../../leave.css';
import './workbench.css';

document.body.classList.add('page-products');

export default {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    backgrounds: { options: { ink: { name: 'ADB / Ink', value: '#101010' } } },
    docs: { theme: create({ base: 'dark', colorPrimary: '#eeede7', colorSecondary: '#eeede7', textColor: '#eeede7', appBg: '#101010', appContentBg: '#101010', fontBase: '"IBM Plex Sans", Arial, Helvetica, sans-serif' }), description: { component: 'Levende eksempler med nettstedets faktiske CSS og genererte HTML. Ingen analyse eller produksjonsinnsending fra Storybook.' } },
  },
  initialGlobals: { backgrounds: { value: 'ink' } },
};
