import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect, waitFor } from '@storybook/test';
import { Tooltip } from './Tooltip';
import { Button } from '../Button/Button';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
  argTypes: {
    content: { description: 'The words to show. One short phrase. Never the only place an action or instruction lives. Required.', control: 'text' },
    children: { description: 'Slot. One focusable element. The tooltip describes it.', control: false },
  },
  args: { content: 'Resolving removes it from the open list' },
  render: (args) => <div style={{ padding: '3rem 6rem' }}><Tooltip {...args}><Button label="Resolve" emphasis="secondary" /></Tooltip></div>,
};
export default meta;
type Story = StoryObj<typeof Tooltip>;
export const Playground: Story = {};
export const ShowOnFocusAndEscape: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    await waitFor(() => expect(c.getByRole('tooltip')).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(c.getByRole('tooltip', { hidden: true })).not.toBeVisible());
  },
};
/** Held open for the accessibility scan. */
export const ShownOpen: Story = {
  play: async () => { await userEvent.tab(); },
};
