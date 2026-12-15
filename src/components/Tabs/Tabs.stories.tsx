import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Tabs } from './Tabs';

const tabs = [
  { id: 'overview', label: 'Overview', panel: <p>An outbound connection from host web-12 to an address on a watch list.</p> },
  { id: 'history', label: 'History', panel: <p>Opened on 3 Nov. Assigned to Priya on 4 Nov.</p> },
  { id: 'related', label: 'Related findings', panel: <p>2 other findings share this host.</p> },
];
const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { layout: 'padded' },
  argTypes: {
    label: { description: 'Names the group of tabs for screen readers. Required.', control: 'text' },
    tabs: { description: 'The tabs in order. Each has an id, a label and a panel (slot).', control: false },
    value: { description: 'The selected tab id. Leave out to let the component keep track.', control: false },
    defaultValue: { description: 'The tab that starts selected.', control: false },
    onChange: { description: 'Called with the new tab id.', control: false },
    size: { description: 'md (default) or sm for dense panels. Same name and options as the Figma variant.', control: 'inline-radio', options: ['md', 'sm'] },
  },
  args: { label: 'Finding details', tabs },
};
export default meta;
type Story = StoryObj<typeof Tabs>;
export const Playground: Story = {};
export const SecondSelected: Story = { args: { defaultValue: 'history' } };
export const Small: Story = { args: { size: 'sm' } };
export const KeyboardArrows: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const first = c.getByRole('tab', { name: 'Overview' });
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{End}');
    await expect(c.getByRole('tab', { name: 'Related findings' })).toHaveAttribute('aria-selected', 'true');
  },
};
