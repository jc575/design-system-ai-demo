import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect, waitFor } from '@storybook/test';
import { FormErrorSummary } from './FormErrorSummary';
import { TextField } from '../TextField/TextField';
import { Button } from '../Button/Button';

const meta: Meta<typeof FormErrorSummary> = {
  title: 'Components/FormErrorSummary',
  component: FormErrorSummary,
  argTypes: {
    errors: { description: 'Slot. The list of problems. Renders nothing when empty.', control: false },
    title: { description: 'Heading. Say it plainly.', control: 'text' },
    submitCount: { description: 'Change this number on each submit so focus moves to the summary again.', control: 'number' },
  },
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof FormErrorSummary>;

export const Playground: Story = {
  args: { errors: [{ fieldId: 'policy-name', message: 'Enter a policy name' }, { fieldId: 'policy-owner', message: 'Choose an owner' }] },
};

const Form = () => {
  const [name, setName] = useState('');
  const [submits, setSubmits] = useState(0);
  const [errors, setErrors] = useState<{ fieldId: string; message: string }[]>([]);
  return (
    <form
      noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', maxWidth: '24rem' }}
      onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); setErrors(name.trim() ? [] : [{ fieldId: 'policy-name', message: 'Enter a policy name' }]); }}
    >
      <FormErrorSummary errors={errors} submitCount={submits} />
      <TextField id="policy-name" label="Policy name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.length > 0} errorMessage="Enter a policy name" />
      <Button label="Save policy" type="submit" />
    </form>
  );
};
export const SubmitEmptyForm: Story = {
  render: () => <Form />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Save policy' }));
    const summary = await c.findByRole('alert', { name: 'There is a problem' });
    await waitFor(() => expect(summary).toHaveFocus());
    await userEvent.click(within(summary).getByRole('link', { name: 'Enter a policy name' }));
    await expect(c.getByLabelText(/Policy name/)).toHaveFocus();
  },
};
