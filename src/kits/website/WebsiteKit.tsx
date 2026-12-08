import React, { useState } from 'react';
import './WebsiteKit.css';
import { Button } from '../../components/Button/Button';
import { TextField } from '../../components/TextField/TextField';
import { Select } from '../../components/Select/Select';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { FormErrorSummary, type FormError } from '../../components/FormErrorSummary/FormErrorSummary';
import { Icon } from '../../components/Icon/Icon';

/* Website kit. Marketing pages built only from core parts and tokens.
   Owner: kit owner with the core owner. A kit never imports from a product. */

export interface NavItem { label: string; href: string }

export const SkipLink = ({ target = '#main' }: { target?: string }) => (
  <a className="wk-skip" href={target}>Skip to main content</a>
);

export const SiteNav = ({ brand, items, current, cta }: { brand: string; items: NavItem[]; current?: string; cta?: React.ReactNode }) => (
  <header className="wk-nav">
    <div className="wk__wrap wk-nav__inner">
      <a className="wk-nav__brand" href="/">{brand}</a>
      <nav aria-label="Main">
        <ul className="wk-nav__list">
          {items.map((i) => (
            <li key={i.href}><a href={i.href} aria-current={current === i.href ? 'page' : undefined}>{i.label}</a></li>
          ))}
        </ul>
      </nav>
      {cta}
    </div>
  </header>
);

export const Hero = ({ eyebrow, title, body, primary, secondary }: { eyebrow?: string; title: string; body: string; primary: string; secondary?: string }) => (
  <section className="wk-hero" aria-labelledby="wk-hero-title">
    {eyebrow && <span className="wk-hero__eyebrow">{eyebrow}</span>}
    <h1 id="wk-hero-title" className="wk-hero__title">{title}</h1>
    <p className="wk-hero__body">{body}</p>
    <div className="wk-hero__actions">
      <Button label={primary} size="lg" />
      {secondary && <Button label={secondary} emphasis="secondary" size="lg" />}
    </div>
  </section>
);

export interface Feature { icon: React.ComponentProps<typeof Icon>['name']; title: string; body: string }

export const FeatureGrid = ({ title, intro, features }: { title: string; intro?: string; features: Feature[] }) => (
  <section className="wk-section" aria-labelledby="wk-features-title">
    <h2 id="wk-features-title" className="wk-section__title">{title}</h2>
    {intro && <p className="wk-section__intro">{intro}</p>}
    <ul className="wk-features">
      {features.map((f) => (
        <li key={f.title} className="wk-feature">
          <span className="wk-feature__icon"><Icon name={f.icon} size="lg" /></span>
          <h3 className="wk-feature__title">{f.title}</h3>
          <p className="wk-feature__body">{f.body}</p>
        </li>
      ))}
    </ul>
  </section>
);

export interface Plan { name: string; price: string; unit: string; points: string[]; cta: string; featured?: boolean }

export const PricingTable = ({ title, intro, plans }: { title: string; intro?: string; plans: Plan[] }) => (
  <section className="wk-section" aria-labelledby="wk-pricing-title">
    <h2 id="wk-pricing-title" className="wk-section__title">{title}</h2>
    {intro && <p className="wk-section__intro">{intro}</p>}
    <div className="wk-pricing">
      {plans.map((p) => (
        <article key={p.name} className="wk-plan" data-featured={p.featured || undefined} aria-label={`${p.name} plan${p.featured ? ', recommended' : ''}`}>
          <h3 className="wk-plan__name">{p.name}{p.featured ? ' (recommended)' : ''}</h3>
          <p className="wk-plan__price">{p.price} <span className="wk-plan__unit">{p.unit}</span></p>
          <ul className="wk-plan__list">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          <Button label={p.cta} emphasis={p.featured ? 'primary' : 'secondary'} />
        </article>
      ))}
    </div>
  </section>
);

export const ContactForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [submits, setSubmits] = useState(0);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FormError[] = [];
    if (!name.trim()) next.push({ fieldId: 'wk-name', message: 'Enter your name so we know who to reply to.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) next.push({ fieldId: 'wk-email', message: 'Enter an email address like name@example.com.' });
    if (!topic) next.push({ fieldId: 'wk-topic', message: 'Choose what your message is about.' });
    setErrors(next);
    setSubmits((n) => n + 1);
    if (!next.length) setSent(true);
  };

  if (sent) {
    return (
      <div className="wk-success" role="status">
        <h3>Thanks, {name}. We got your message.</h3>
        <p>We reply within two business days, at {email}.</p>
      </div>
    );
  }
  const err = (id: string) => errors.find((x) => x.fieldId === id)?.message;
  return (
    <form className="wk-form" onSubmit={submit} noValidate>
      <FormErrorSummary errors={errors} submitCount={submits} />
      <TextField id="wk-name" label="Your name" value={name} onChange={(e) => setName(e.target.value)} error={!!err('wk-name')} errorMessage={err('wk-name')} required />
      <TextField id="wk-email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} helperText="We only use this to reply." error={!!err('wk-email')} errorMessage={err('wk-email')} required />
      <Select id="wk-topic" label="What is this about?" value={topic} onChange={(e) => setTopic(e.target.value)} error={!!err('wk-topic')} errorMessage={err('wk-topic')} required>
        <option value="">Choose one</option>
        <option value="sales">Pricing or plans</option>
        <option value="support">Help with my account</option>
        <option value="press">Press</option>
      </Select>
      <Checkbox label="Send me product news (optional)" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
      <div><Button type="submit" label="Send message" /></div>
    </form>
  );
};

export interface FooterColumn { heading: string; links: NavItem[] }

export const SiteFooter = ({ columns, legal }: { columns: FooterColumn[]; legal: string }) => (
  <footer className="wk-footer">
    <div className="wk__wrap">
      <div className="wk-footer__grid">
        {columns.map((c) => (
          <nav key={c.heading} aria-label={c.heading}>
            <h2>{c.heading}</h2>
            <ul>{c.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
          </nav>
        ))}
      </div>
      <p className="wk-footer__legal">{legal}</p>
    </div>
  </footer>
);

export const KIT_NAV: NavItem[] = [{ label: 'Product', href: '#product' }, { label: 'Pricing', href: '#pricing' }, { label: 'Contact', href: '#contact' }];
export const KIT_FEATURES: Feature[] = [
  { icon: 'shield-check', title: 'See every risk in one list', body: 'Findings from all your tools land in one place, sorted by how much they matter.' },
  { icon: 'check', title: 'Fix what matters first', body: 'Assign a finding to an owner in two clicks. They get the context with it.' },
  { icon: 'circle-alert', title: 'Know when something slips', body: 'Overdue findings rise to the top. Nothing waits quietly.' },
];
export const KIT_PLANS: Plan[] = [
  { name: 'Team', price: '$12', unit: 'per person per month', points: ['Up to 10 people', 'Email support'], cta: 'Start with Team' },
  { name: 'Business', price: '$29', unit: 'per person per month', points: ['Unlimited people', 'Single sign-on', 'Priority support'], cta: 'Start with Business', featured: true },
  { name: 'Enterprise', price: 'Talk to us', unit: '', points: ['Custom contract', 'Dedicated support'], cta: 'Contact sales' },
];
export const KIT_FOOTER: FooterColumn[] = [
  { heading: 'Product', links: [{ label: 'Features', href: '#product' }, { label: 'Pricing', href: '#pricing' }] },
  { heading: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Contact', href: '#contact' }] },
  { heading: 'Legal', links: [{ label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms' }] },
];

/** A whole marketing page, composed from the kit. Sample copy is invented. */
export const WebsitePage = () => (
  <div className="wk">
    <SkipLink />
    <SiteNav brand="Northwind" items={KIT_NAV} cta={<Button label="Start free" size="sm" />} />
    <main id="main" className="wk__wrap">
      <Hero eyebrow="Security review, simplified" title="Find the risks that matter and fix them" body="Northwind gathers findings from your tools, ranks them, and helps the right person act. No spreadsheets." primary="Start free" secondary="See how it works" />
      <div id="product"><FeatureGrid title="What you get" intro="Three jobs, done well." features={KIT_FEATURES} /></div>
      <div id="pricing"><PricingTable title="Simple pricing" intro="Pay for people, not for features." plans={KIT_PLANS} /></div>
      <section id="contact" className="wk-section" aria-labelledby="wk-contact-title">
        <h2 id="wk-contact-title" className="wk-section__title">Talk to us</h2>
        <p className="wk-section__intro">A person reads every message.</p>
        <ContactForm />
      </section>
    </main>
    <SiteFooter columns={KIT_FOOTER} legal="© Northwind. Sample company for this demo." />
  </div>
);
