import React from 'react';
import type { Preview } from '@storybook/react';
import '@fontsource-variable/inter';
import '../src/tokens/primitives.css';       // shared primitives
import '../src/tokens/primitives.color.css';
import '../src/tokens/semantic.css';         // shared core semantic
import '../src/tokens/base.css';
import '../src/kits/website/tokens.css';     // the kit's own semantic layer, loaded last so it wins

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      defaultValue: 'light',
      toolbar: { title: 'Theme', icon: 'circlehollow', items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }], dynamicTitle: true },
    },
  },
  decorators: [
    (Story, context) => {
      document.documentElement.setAttribute('data-theme', context.globals.theme === 'dark' ? 'dark' : 'light');
      return <div className="ds-canvas"><Story /></div>;
    },
  ],
  parameters: {
    layout: 'centered',
    backgrounds: { disable: true },
    a11y: { element: '#storybook-root' },
    docs: { toc: { title: 'On this page', headingSelector: 'h2, h3' } },
    options: { storySort: { order: ['Website kit', ['Kit tokens', 'Parts']] } },
  },
};
export default preview;
