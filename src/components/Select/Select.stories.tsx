import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Select } from './Select';

const options = (
  <>
    <option value="">Choose a severity</option>
    <option value="critical">Critical</option>
    <option value="high">High</option>
    <option value="medium">Medium</option>
  </>
);
const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  argTypes: {
    label: { description: 'Visible label. Required.', control: 'text' },
    helperText: { description: 'Short help under the field. Linked for screen readers.', control: 'text' },
    error: { description: 'Two options (valid or invalid), so this is a boolean.', control: 'boolean' },
    errorMessage: { description: 'What went wrong and how to fix it. Shown only when error is true.', control: 'text' },
    required: { description: 'Adds "(required)" in text.', control: 'boolean' },
    disabled: { description: 'Native disabled state.', control: 'boolean' },
    children: { description: 'Slot. Pass option elements.', control: false },
  },
  args: { label: 'Minimum severity', helperText: undefined, error: false, required: false, disabled: false, children: options },
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Playground: Story = {};
export const Required: Story = { args: { required: true, helperText: 'Findings below this level are hidden.' } };
export const ErrorState: Story = { args: { required: true, error: true, errorMessage: 'Choose a severity so we know which findings to show.' } };
export const Disabled: Story = { args: { disabled: true } };
export const ChooseOption: Story = {
  play: async ({ canvasElement }) => {
    const sel = within(canvasElement).getByLabelText('Minimum severity');
    await userEvent.selectOptions(sel, 'high');
    await expect(sel).toHaveValue('high');
  },
};
