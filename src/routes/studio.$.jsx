import React, { Suspense, lazy } from 'react';
import { createFileRoute } from '@tanstack/react-router';

const SanityStudioView = lazy(() => import('../components/Studio/SanityStudioView'));

function StudioRouteComponent() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-zinc-200">
          Loading Indigo Studio...
        </div>
      }
    >
      <SanityStudioView />
    </Suspense>
  );
}

export const Route = createFileRoute('/studio/$')({
  component: StudioRouteComponent,
});
