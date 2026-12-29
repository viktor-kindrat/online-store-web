'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Skeleton } from '@/components/ui/skeleton';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { errorMessage } from '@/lib/utils/errors';
import { useSession } from '@/features/auth/session';
import type { CustomerProfile } from '@/lib/api/types';
import { AddressSection } from './address-section';
import { EmailSection } from './email-section';
import { ProfileForm } from './profile-form';

const LOGIN_FOR_PROFILE = '/login?next=/profile';

export function ProfileSkeleton(): ReactNode {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border p-5">
        <Skeleton className="h-6 w-40" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="flex flex-col gap-4 rounded-xl border border-border p-5">
        <Skeleton className="h-6 w-40" />
        {Array.from({ length: 2 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}

export function ProfileView(): ReactNode {
  const router = useRouter();
  const { user, loading: sessionLoading } = useSession();
  const profile = useApiResource<CustomerProfile>(user ? '/customers/me' : null);

  useEffect(() => {
    if (!sessionLoading && !user) {
      router.replace(LOGIN_FOR_PROFILE);
    }
  }, [sessionLoading, user, router]);

  if (profile.data === null) {
    if (profile.loading || !user) {
      return <ProfileSkeleton />;
    }
    return (
      <LoadFailed
        message={errorMessage(profile.error, 'Не вдалося завантажити профіль')}
        onRetry={profile.reload}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)]">
        <h2 className="text-lg font-semibold">Особисті дані</h2>
        <ProfileForm
          profile={profile.data}
          onSaved={(updated) => profile.mutate(() => updated)}
        />
      </section>
      {user ? <EmailSection email={user.email} /> : null}
      <AddressSection />
    </div>
  );
}
