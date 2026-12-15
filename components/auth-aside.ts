import type { AuthAsideContent } from './ui';

/** Left-column copy for the organization sign-in and sign-up pages (kept in line with the public "For organizations" page). */
export const signInAside: AuthAsideContent = {
  eyebrow: 'Welcome back',
  title: 'Your campaigns, creators and team in one place.',
  lead: 'Pick up where you left off: shortlists, offers, messages and results from your collaborations are waiting.',
  points: [
    { title: 'Find the right creators', body: 'Filter by expertise, markets, languages and audience, and see why each profile matched.' },
    { title: 'Run every collaboration end to end', body: 'Offers, deliverables, approvals, shipping and messages in one shared workspace.' },
    { title: 'Measure what worked', body: 'Views, clicks, installs and sign-ups recorded against each collaboration, with sources.' },
  ],
  stats: [
    { value: '$0', label: 'Fees or commissions' },
    { value: '4', label: 'Team roles with permissions' },
  ],
};

export const registerAside: AuthAsideContent = {
  eyebrow: 'For brands/organizations',
  title: 'Find creators with the right expertise, audience and markets.',
  lead: 'Whether you ship a physical product, a SaaS platform, a mobile game or an online course, discover content creators/influencers and manage the whole collaboration in one place.',
  points: [
    { title: 'Discovery that explains itself', body: 'Combine expertise, location, language and audience filters; every result shows why it matched.' },
    { title: 'Verified on both sides', body: 'Verify your domain or registration documents to unlock search, messaging and offers.' },
    { title: 'Bring your team', body: 'Invite owners, admins, campaign managers and analysts with the right permissions.' },
    { title: 'Free, with no catches', body: 'No rate cards, commissions or paid placements.' },
  ],
  stats: [
    { value: '$0', label: 'Fees or commissions' },
    { value: '4', label: 'Filter dimensions' },
    { value: '3', label: 'Verification levels' },
    { value: '4', label: 'Team roles' },
  ],
  footnote: 'Use your work email: it speeds up verification.',
};
