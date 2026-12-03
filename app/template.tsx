import { ViewTransition } from 'react';

/**
 * Templates remount on every navigation, so the page content gets an enter/exit
 * view transition (styled in globals.css). Browsers without the View Transitions
 * API navigate normally.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
