import React from 'react';
import { AppBootstrap } from './src/app/bootstrap';
import { ErrorBoundary } from './src/components/ui/ErrorBoundary';

const SafeErrorBoundary: any = (ErrorBoundary as any)?.default || ErrorBoundary;
const SafeAppBootstrap: any = (AppBootstrap as any)?.default || AppBootstrap;

export default function App() {
  console.log(
    '>>> [BOOT] App mounted, SafeErrorBoundary:',
    typeof SafeErrorBoundary,
    'SafeAppBootstrap:',
    typeof SafeAppBootstrap,
  );
  return (
    <SafeErrorBoundary>
      <SafeAppBootstrap />
    </SafeErrorBoundary>
  );
}
