import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect, waitFor } from '@storybook/test';
import { Drawer } from './Drawer';
import { Button } from '../Button/Button';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import { Select } from '../Select/Select';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  parameters: { layout: 'centered' },
  argTypes: {
    open: { description: 'Whether the drawer is showing. The parent owns this.', control: false },
    onClose: { description: 'Called on Escape or the close button. Set open to false here.', control: false },
    title: { description: 'Visible heading. Required. Names the drawer for screen readers.', control: 'text' },
    size: { description: 'Three widths. More than two options, so this is a variant. Fills the screen on a phone.', control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { description: 'Slot. The detail content. It scrolls, the heading and buttons stay.', control: false },
    footer: { description: 'Slot. Buttons, with the main action last.', control: false },
  },
};
export default meta;
type Story = StoryObj<typeof Drawer>;

const Finding = () => (
  <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
    <div><StatusBadge severity="high" /></div>
    <p>An outbound connection from host web-07 matched a known command and control address. First seen 14 minutes ago.</p>
    <Select label="Owner" defaultValue="">
      <option value="" disabled>Choose an owner</option>
      <option>Priya N.</option>
      <option>Marcus T.</option>
    </Select>
    <Select label="Status" defaultValue="open">
      <option value="open">Open</option>
      <option value="investigating">Investigating</option>
      <option value="resolved">Resolved</option>
    </Select>
  </div>
);

const Demo = ({ size = 'md', long = false, startOpen = false }: { size?: 'sm' | 'md' | 'lg'; long?: boolean; startOpen?: boolean }) => {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button label="Open finding F-1043" onClick={() => setOpen(true)} />
      <Drawer
        open={open} onClose={() => setOpen(false)} size={size} title="Finding F-1043"
        footer={
          <>
            <Button label="Cancel" emphasis="secondary" onClick={() => setOpen(false)} />
            <Button label="Save changes" onClick={() => setOpen(false)} />
          </>
        }
      >
        {long ? Array.from({ length: 16 }, (_, i) => <p key={i}>Event {i + 1}. Long content scrolls inside the drawer body, and the heading and buttons stay in view.</p>) : <Finding />}
      </Drawer>
    </>
  );
};

export const Playground: Story = { render: () => <Demo /> };
export const Narrow: Story = { render: () => <Demo size="sm" /> };
export const Wide: Story = { render: () => <Demo size="lg" /> };
export const LongContent: Story = { render: () => <Demo long /> };
/** Starts open, so the accessibility scan checks the drawer itself. */
export const ShownOpen: Story = { render: () => <Demo startOpen /> };
export const OpenAndClose: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Open finding F-1043' });
    await userEvent.click(trigger);
    const drawer = await within(document.body).findByRole('dialog', { name: 'Finding F-1043' });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(drawer).not.toBeVisible());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
