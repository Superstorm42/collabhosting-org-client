// Local DTOs for this app (not shared with other repositories).
export interface User {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  accountType: 'creator' | 'organization';
  timezone: string | null;
}
export interface Workspaces {
  user: User;
  creatorProfile: { id: string; displayName: string; status: string } | null;
  organizations: Array<{ id: string; name: string; slug: string; role: string; status: string; assuranceLevel: string }>;
}
