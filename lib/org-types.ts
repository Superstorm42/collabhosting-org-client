// Local DTOs for organization screens.
export interface Option { code: string; name: string }
export interface Organization {
  id: string;
  name: string;
  countryCode: string;
  websiteUrl: string | null;
  status: string;
  assuranceLevel: 'none' | 'email_verified' | 'domain_verified' | 'business_verified';
  myRole: 'owner' | 'admin' | 'campaign_manager' | 'analyst';
}
export interface Verification { id: string; method: string; assuranceLevel: string; status: string; decisionReason: string | null; submittedAt: string | null }
export interface DiscoveryResult {
  id: string;
  displayName: string;
  headline: string | null;
  countryCode: string;
  niches: string[];
  matchedOn: string[];
  primaryChannel: {
    platformCode: string;
    handle: string;
    followers: number | null;
    avgViews: number | null;
    engagement: { metric: string; value: number } | null;
    metricsCollectedAt: string | null;
    metricsVerificationStatus: string | null;
  };
}
export const ASSURANCE_LABEL: Record<Organization['assuranceLevel'], string> = {
  none: 'Not verified',
  email_verified: 'Email verified (mailbox only)',
  domain_verified: 'Domain verified',
  business_verified: 'Business verified',
};
