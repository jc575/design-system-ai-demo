import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  argTypes: {
    label: { description: 'Visible text. Required.', control: 'text' },
    helperText: { description: 'Short help under the label. Linked for screen readers.', control: 'text' },
    indeterminate: { description: 'Two options, so this is a boolean. For a "select all" box when only some children are checked.', control: 'boolean' },
    error: { description: 'Two options (valid or invalid), so this is a boolean.', control: 'boolean' },
    errorMessage: { description: 'What went wrong and how to fix it. Shown only when error is true.', control: 'text' },
    labelHidden: { description: 'Hides the text visually and keeps it for screen readers. Only inside a table row.', control: 'boolean' },
    disabled: { description: 'Native disabled state.', control: 'boolean' },
  },
  args: { label: 'Notify me about new critical findings', helperText: undefined, indeterminate: false, error: false, labelHidden: false, disabled: false },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Playground: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { label: 'Select all findings', indeterminate: true } };
export const WithHelp: Story = { args: { helperText: 'Sent to your work email once a day.' } };
export const ErrorState: Story = { args: { label: 'I have read the retention policy', error: true, errorMessage: 'Confirm that you have read the policy to continue.' } };
export const Disabled: Story = { args: { disabled: true } };
export const ToggleWithKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Notify me about new critical findings' });
    box.focus();
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
  },
};
