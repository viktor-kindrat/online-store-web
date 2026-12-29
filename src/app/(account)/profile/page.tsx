import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProfileSkeleton, ProfileView } from '@/features/account/profile-view';

export const metadata: Metadata = { title: 'Профіль' };

export default function ProfilePage() {
  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">Профіль</h1>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileView />
      </Suspense>
    </>
  );
}
