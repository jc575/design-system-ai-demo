import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { layout: 'padded' },
  argTypes: {
    label: { description: 'Says what is loading. Screen readers read it. Required.', control: 'text' },
    lines: { description: 'How many text lines. Ignored when block is true.', control: { type: 'number', min: 1, max: 8 } },
    block: { description: 'Two options, so this is a boolean. One tall rectangle for a card or chart.', control: 'boolean' },
  },
  args: { label: 'Loading findings', lines: 3, block: false },
};
export default meta;
type Story = StoryObj<typeof Skeleton>;
export const Playground: Story = {};
export const Block: Story = { args: { block: true, label: 'Loading chart' } };
export const OneLine: Story = { args: { lines: 1 } };
