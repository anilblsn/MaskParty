import type { IdentityId } from '@/constants/identity';

export type ProfileVisitor = {
  id: string;
  profileId: string;
  username: string;
  identity: IdentityId;
  visitedAt: string;
  visitCount: number;
};
