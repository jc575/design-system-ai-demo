import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Pagination } from './Pagination';

const meta: Meta<typeof Pagination> = {
  title: 'Components/Pagination',
  component: Pagination,
  argTypes: {
    page: { description: 'The current page, starting at 1.', control: 'number' },
    pageCount: { description: 'How many pages there are.', control: 'number' },
    onPageChange: { description: 'Called with the new page number.', control: false },
    summary: { description: 'Slot. Optional text such as "Showing 1 to 10 of 84".', control: 'text' },
    label: { description: 'Names the navigation for screen readers. Change it when a page has more than one.', control: 'text' },
  },
  args: { page: 1, pageCount: 9, summary: 'Showing 1 to 10 of 84 findings' },
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Pagination>;

const Stateful = (args: React.ComponentProps<typeof Pagination>) => {
  const [page, setPage] = useState(args.page);
  return <Pagination {...args} page={page} onPageChange={setPage} />;
};
export const Playground: Story = { render: (args) => <Stateful {...args} /> };
export const LastPage: Story = { args: { page: 9 }, render: (args) => <Stateful {...args} /> };
export const MoveWithKeyboard: Story = {
  render: (args) => <Stateful {...args} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(c.getByRole('button', { name: 'Next' }));
    await expect(c.getAllByText('Page 2 of 9')[0]).toBeVisible();
  },
};
