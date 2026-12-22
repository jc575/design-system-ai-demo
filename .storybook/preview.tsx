import React from 'react';
import { DocsAnchor } from '../src/docs/blocks';
import type { Preview } from '@storybook/react';
import '@fontsource-variable/inter';
import '../src/tokens/primitives.css';
import '../src/tokens/primitives.color.css';
import '../src/tokens/semantic.css';
import '../src/tokens/base.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'high-contrast', title: 'High contrast' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = ['dark', 'high-contrast'].includes(context.globals.theme) ? context.globals.theme : 'light';
      document.documentElement.setAttribute('data-theme', theme);
      return (
        <div className="ds-canvas">
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
    backgrounds: { disable: true },
    a11y: { element: '#storybook-root' },
    docs: { toc: { title: 'On this page', headingSelector: 'h2, h3' }, components: { a: DocsAnchor } },
    options: {
      storySort: {
        order: [
          // Keep identical to src/docs/pageOrder.ts. Storybook needs it written inline. `npm run check:pages` fails if they differ.
          'Introduction',
          'Use it in code',
          'Ecosystem',
          ['How it all connects', 'Map'],
          'Method',
          ['Start here', 'How naming works', 'Which token do I use', 'Decision log', 'Scaling and contribution', 'Where documentation lives', 'Running it as a team', 'Onboarding by role', 'Operating the ecosystem', 'From design to production', 'How knowledge is written for agents', 'Research and sources'],
          'Playbook',
          ['Where everything lives', 'Build your second brain', 'Designer', 'Engineer', 'Architect', 'Product owner', 'Working agreements', 'Intake and requests', 'Skills library', 'Kits', 'Figma library'],
          'Foundations',
          [
            'Start here',
            'Primitives',
            ['Color', 'Typography', 'Space', 'Radius and stroke', 'Shadow'],
            'Semantic',
            ['How semantic tokens work', 'Background', 'Text', 'Border and focus', 'Icon', 'Typography', 'Space', 'Radius and border width', 'Elevation', 'Motion'],
            'Iconography',
            'Figma to code parity',
          ],
          'Components',
          ['Button', 'TextField', 'Checkbox', 'Select', 'Combobox', 'Dialog', 'Drawer', 'Alert', 'Toast', 'Tabs', 'Skeleton', 'Tooltip', 'FormField', 'DataTable', 'Pagination', 'FormErrorSummary', 'StatusBadge', 'Icon'],
          'Patterns',
          ['Form footer', 'Destructive confirmation', 'Empty state', 'Data grids', 'Date entry', 'Review findings workflow'],
          'Kits',
          ['Overview'],
          'Process',
          ['Process log'],
        ],
      },
    },
  },
};
export default preview;
