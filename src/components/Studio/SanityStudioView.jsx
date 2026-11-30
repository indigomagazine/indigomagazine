import React from 'react';
import { Studio } from 'sanity';
import { sanityConfig } from '../../sanity/config';

export default function SanityStudioView() {
  return (
    <div style={{ height: '100vh', width: '100vw', margin: 0, overflow: 'hidden' }}>
      <Studio config={sanityConfig} />
    </div>
  );
}
