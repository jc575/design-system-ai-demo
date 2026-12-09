import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect, waitFor } from '@storybook/test';
import { Toast } from './Toast';
import { Button } from '../Button/Button';

const meta: Meta<typeof Toast> = {
  title: 'Components/Toast',
  component: Toast,
  parameters: { layout: 'centered' },
  argTypes: {
    open: { description: 'Whether the toast is showing. The parent owns this.', control: false },
    onClose: { description: 'Called on close, on timeout, or on Escape inside it. Set open to false here.', control: false },
    tone: { description: 'Three tones, so this is a variant. Errors that stop the person are Alerts, because a toast disappears.', control: 'inline-radio', options: ['info', 'success', 'warning'] },
    children: { description: 'Slot. One short sentence that says what happened.', control: false },
    action: { description: 'Slot. One button, such as Undo.', control: false },
    duration: { description: 'Milliseconds before it closes. 0 keeps it until closed. Pauses on hover and focus.', control: 'number' },
  },
};
export default meta;
type Story = StoryObj<typeof Toast>;

const Demo = ({ tone = 'info', startOpen = false, withAction = false }: { tone?: 'info' | 'success' | 'warning'; startOpen?: boolean; withAction?: boolean }) => {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button label="Resolve finding" onClick={() => setOpen(true)} />
      <Toast open={open} onClose={() => setOpen(false)} tone={tone} duration={startOpen ? 0 : 8000}
        action={withAction ? <Button label="Undo" emphasis="tertiary" onClick={() => setOpen(false)} /> : undefined}>
        {tone === 'warning' ? 'Finding F-1043 is still open for 2 other groups.' : 'Finding F-1043 resolved.'}
      </Toast>
    </>
  );
};

export const Playground: Story = { render: () => <Demo /> };
export const WithUndo: Story = { render: () => <Demo withAction /> };
export const Success: Story = { render: () => <Demo tone="success" withAction /> };
export const Warning: Story = { render: () => <Demo tone="warning" /> };
/** Starts open and stays, so the accessibility scan checks the toast itself. */
export const ShownOpen: Story = { render: () => <Demo startOpen withAction /> };
export const ShowAndClose: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Resolve finding' }));
    const region = within(document.body).getByRole('status');
    await waitFor(() => expect(within(region).getByText(/resolved/)).toBeVisible());
    await userEvent.click(within(region).getByRole('button', { name: 'Close' }));
    await expect(within(region).queryByText(/resolved/)).toBeNull();
  },
};
