
'use client';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { theme } from './material-theme';

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  // Note: Removing NextAppDirEmotionCacheProvider (or AppRouterCacheProvider)
  // means that Material UI styles might not be correctly SSR'd with Next.js App Router.
  // This can lead to a Flash of Unstyled Content (FOUC) or styles appearing only client-side.
  // To enable proper SSR for MUI styles, the '@mui/material-nextjs' package should be installed
  // and AppRouterCacheProvider should be used here as per MUI documentation.
  // This change is made to resolve the "Module not found" error as the package was not listed in dependencies.
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

