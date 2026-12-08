import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect, waitFor } from '@storybook/test';
import { Dialog } from './Dialog';
import { Button } from '../Button/Button';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: { layout: 'centered' },
  argTypes: {
    open: { description: 'Whether the dialog is showing. The parent owns this.', control: false },
    onClose: { description: 'Called on Escape or the close button. Set open to false here.', control: false },
    title: { description: 'Visible heading. Required. Names the dialog for screen readers.', control: 'text' },
    size: { description: 'Three widths. More than two options, so this is a variant.', control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { description: 'Slot. The content.', control: false },
    footer: { description: 'Slot. Buttons, with the main action last.', control: false },
  },
};
export default meta;
type Story = StoryObj<typeof Dialog>;

const Demo = ({ size = 'md', long = false, destructive = false, startOpen = false }: { size?: 'sm' | 'md' | 'lg'; long?: boolean; destructive?: boolean; startOpen?: boolean }) => {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button label={destructive ? 'Delete policy' : 'Assign finding'} onClick={() => setOpen(true)} destructive={destructive} />
      <Dialog
        open={open} onClose={() => setOpen(false)} size={size} title={destructive ? 'Delete "Block risky downloads"?' : 'Assign finding F-1043'}
        footer={
          <>
            <Button label="Cancel" emphasis="secondary" autoFocus={destructive} onClick={() => setOpen(false)} />
            <Button label={destructive ? 'Delete policy' : 'Assign'} destructive={destructive} onClick={() => setOpen(false)} />
          </>
        }
      >
        {destructive ? (
          <p>This removes the policy from 14 groups. You cannot undo this.</p>
        ) : long ? (
          Array.from({ length: 14 }, (_, i) => <p key={i}>Paragraph {i + 1}. Long content scrolls inside the dialog body, and the heading and buttons stay in view.</p>)
        ) : (
          <p>Pick who should investigate this finding. They get an email with the details.</p>
        )}
      </Dialog>
    </>
  );
};

export const Playground: Story = { render: () => <Demo /> };
export const Small: Story = { render: () => <Demo size="sm" /> };
export const LongContent: Story = { render: () => <Demo long /> };
export const DestructiveConfirmation: Story = { render: () => <Demo size="sm" destructive /> };
/** Starts open, so the accessibility scan checks the dialog itself. */
export const ShownOpen: Story = { render: () => <Demo startOpen /> };
export const OpenAndCancel: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Assign finding' });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog', { name: 'Assign finding F-1043' });
    await waitFor(() => expect(dialog).toBeVisible()); // it fades in, so wait for it
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(dialog).not.toBeVisible());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
