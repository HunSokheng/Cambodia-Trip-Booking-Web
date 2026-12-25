export const APP_ROLES = ['customer', 'operator', 'admin', 'super_admin'] as const;

export type AppRole = (typeof APP_ROLES)[number];

export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly roles: readonly AppRole[];
}

export interface AuthSession {
  readonly user: AuthenticatedUser;
  readonly expiresAt: number;
}
