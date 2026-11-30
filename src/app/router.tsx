import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';

export function Router({ children }: { children: ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}
