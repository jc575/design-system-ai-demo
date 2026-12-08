import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, expect, userEvent } from '@storybook/test';
import { SiteNav, Hero, FeatureGrid, PricingTable, ContactForm, SiteFooter, WebsitePage, KIT_NAV, KIT_FEATURES, KIT_PLANS, KIT_FOOTER } from './WebsiteKit';

const meta: Meta = {
  title: 'Kits/Website kit',
  parameters: { layout: 'fullscreen' },
};
export default meta;
type S = StoryObj;

const Frame = ({ children }: { children: React.ReactNode }) => <div className="wk">{children}</div>;

export const Navigation: S = { render: () => <Frame><SiteNav brand="Northwind" items={KIT_NAV} current="#pricing" /></Frame> };
export const HeroSection: S = { render: () => <Frame><div className="wk__wrap"><Hero eyebrow="Security review, simplified" title="Find the risks that matter and fix them" body="Northwind gathers findings from your tools and ranks them." primary="Start free" secondary="See how it works" /></div></Frame> };
export const Features: S = { render: () => <Frame><div className="wk__wrap"><FeatureGrid title="What you get" intro="Three jobs, done well." features={KIT_FEATURES} /></div></Frame> };
export const Pricing: S = { render: () => <Frame><div className="wk__wrap"><PricingTable title="Simple pricing" plans={KIT_PLANS} /></div></Frame> };
export const Footer: S = { render: () => <Frame><SiteFooter columns={KIT_FOOTER} legal="© Northwind. Sample company for this demo." /></Frame> };

export const ContactFormErrors: S = {
  render: () => <Frame><div className="wk__wrap" style={{ padding: 'var(--space-lg)' }}><ContactForm /></div></Frame>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Send message' }));
    await expect(await c.findByText('There is a problem')).toBeVisible();
    await expect(c.getAllByText('Enter your name so we know who to reply to.').length).toBeGreaterThan(0);
  },
};

export const ContactFormSuccess: S = {
  render: () => <Frame><div className="wk__wrap" style={{ padding: 'var(--space-lg)' }}><ContactForm /></div></Frame>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByLabelText(/Your name/), 'Maya');
    await userEvent.type(c.getByLabelText(/Email/), 'maya@example.com');
    await userEvent.selectOptions(c.getByLabelText(/What is this about/), 'sales');
    await userEvent.click(c.getByRole('button', { name: 'Send message' }));
    await expect(await c.findByText(/Thanks, Maya/)).toBeVisible();
  },
};

export const FullPage: S = { name: 'Full page', render: () => <WebsitePage /> };
