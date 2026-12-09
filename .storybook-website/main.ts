// The Website kit has its own Storybook. Same primitives and core tokens as the base, plus the kit's own semantic layer.
// Built into storybook-static/kits/website so one deployment serves both.
import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  stories: ['../src/kits/website/**/*.mdx', '../src/kits/website/**/*.stories.@(ts|tsx)'],
  addons: [
    { name: '@storybook/addon-essentials', options: { docs: false } },
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-a11y',
    '@storybook/addon-interactions',
  ],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: { defaultName: 'Docs' },
  core: { disableTelemetry: true },
};
export default config;
