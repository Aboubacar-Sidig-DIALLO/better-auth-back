/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
// Types Prisma générés - les types peuvent ne pas être entièrement résolus par TS
import type { Role, User } from '../generated/prisma/client.js';

export type RoleType = Role;

export type UserWithRole = User & {
  role: RoleType | null;
};

export type UserWithRoleResult = UserWithRole | null;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role?: string;
  roleId?: string;
}

