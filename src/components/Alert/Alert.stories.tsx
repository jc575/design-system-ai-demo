import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Components/Alert',
  component: Alert,
  parameters: { layout: 'padded' },
  argTypes: {
    tone: { description: 'Four tones, so this is a variant. Each has its own icon shape and its own word, so meaning never rests on color.', control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] },
    title: { description: 'Visible heading. Required. Say what happened in a few words.', control: 'text' },
    children: { description: 'Slot. What to do next, in plain language.', control: false },
    action: { description: 'Slot. One link or button, such as Try again.', control: false },
    dismissible: { description: 'Shows a close button. Leave off for messages the person must act on.', control: 'boolean' },
    onDismiss: { description: 'Called when the close button is pressed. Hide the alert here.', control: false },
  },
  args: { tone: 'info', title: 'Findings refresh every 15 minutes', children: 'New findings can take a short while to appear in the list.' },
};
export default meta;
type Story = StoryObj<typeof Alert>;

export const Playground: Story = {};
export const Success: Story = { args: { tone: 'success', title: '12 findings were resolved', children: 'They moved to Resolved. You can reopen them for 30 days.' } };
export const Warning: Story = { args: { tone: 'warning', title: '3 findings are past their due date', children: 'Assign an owner so they are not missed.' } };
export const Danger: Story = { args: { tone: 'danger', title: 'We could not save your changes', children: 'Check your connection, then try again. Your edits are still on this page.', action: <a href="#retry">Try again</a> } };
export const Dismissible: Story = {
  render: (args) => {
    const [shown, setShown] = useState(true);
    return shown ? <Alert {...args} dismissible onDismiss={() => setShown(false)} /> : <p>Alert dismissed.</p>;
  },
};
