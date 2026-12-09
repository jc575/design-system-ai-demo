import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Combobox } from './Combobox';
import { OWNERS } from '../DataTable/sampleData';

const options = OWNERS.map((o) => ({ value: o.toLowerCase().replace(/\s+/g, '-'), label: o }));
const meta: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  argTypes: {
    label: { description: 'Visible label. Required.', control: 'text' },
    options: { description: 'Slot. The choices, filtered as the person types.', control: false },
    value: { description: 'The chosen value, or null. Leave out and the component keeps its own.', control: false },
    onChange: { description: 'Called with the chosen value, or null when cleared.', control: false },
    helperText: { description: 'Short help under the field.', control: 'text' },
    error: { description: 'Two options (valid or invalid), so this is a boolean.', control: 'boolean' },
    errorMessage: { description: 'What went wrong and how to fix it.', control: 'text' },
    emptyText: { description: 'Shown when nothing matches. Say what to do next.', control: 'text' },
    required: { control: 'boolean', description: 'Adds "(required)" in text.' },
    disabled: { control: 'boolean', description: 'Native disabled state.' },
    placeholder: { control: 'text', description: 'A hint, never the label.' },
    id: { control: false, description: 'Optional id, so a form error summary can link to the field.' },
  },
  args: { label: 'Assign to', options, helperText: 'Type a name or press the down arrow.', error: false, required: false, disabled: false },
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Combobox>;

export const Playground: Story = {};
export const ErrorState: Story = { args: { required: true, error: true, errorMessage: 'Choose who should investigate this finding.' } };
export const Disabled: Story = { args: { disabled: true } };
export const FilterAndChooseWithKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Assign to' });
    await userEvent.click(input);
    await userEvent.keyboard('may');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const list = within(canvasElement).getByRole('listbox');
    await expect(within(list).getAllByRole('option')).toHaveLength(1); // only Maya Chen contains "may"
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('Maya Chen');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};
export const NoMatch: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Assign to' });
    await userEvent.type(input, 'zzz');
    await expect(within(canvasElement).getAllByText(/No matches/)[0]).toBeVisible();
  },
};
/** Leaves the list open, so the accessibility scan checks the open listbox. */
export const ListOpen: Story = {
  parameters: { layout: 'padded' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Assign to' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
  },
};
