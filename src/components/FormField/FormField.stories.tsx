import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FormField } from './FormField';
import { Checkbox } from '../Checkbox/Checkbox';

const meta: Meta<typeof FormField> = {
  title: 'Components/FormField',
  component: FormField,
  parameters: { layout: 'padded' },
  argTypes: {
    legend: { description: 'Visible question for the group. Required.', control: 'text' },
    helperText: { description: 'Short help under the legend.', control: 'text' },
    required: { description: 'Two options, so this is a boolean. Adds (required).', control: 'boolean' },
    error: { description: 'Two options (valid or invalid), so this is a boolean.', control: 'boolean' },
    errorMessage: { description: 'Says what went wrong and how to fix it. Shown only when error is true.', control: 'text' },
    children: { description: 'Slot. The controls in the group.', control: false },
  },
  args: {
    legend: 'Notify me about',
    helperText: 'Pick every kind of finding you want an email for.',
    children: (<>
      <Checkbox label="Critical findings" defaultChecked />
      <Checkbox label="High findings" />
      <Checkbox label="Findings assigned to me" />
    </>),
  },
};
export default meta;
type Story = StoryObj<typeof FormField>;
export const Playground: Story = {};
export const Required: Story = { args: { required: true } };
export const WithError: Story = {
  args: {
    required: true, error: true, errorMessage: 'Pick at least one kind of finding, then save again.',
    children: (<>
      <Checkbox label="Critical findings" />
      <Checkbox label="High findings" />
      <Checkbox label="Findings assigned to me" />
    </>),
  },
};
