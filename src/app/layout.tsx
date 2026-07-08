
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { PageTransitionWrapper } from '@/components/layout/page-transition-wrapper';
import { ConvexProvider } from '@/components/providers/convex-provider';
import { CustomAuthProvider } from '@/providers/custom-auth-provider';

export const metadata: Metadata = {
  title: 'AttendEase - Student Attendance Tracker',
  description: 'A modern solution for tracking student attendance efficiently.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "SF Pro", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
        <ConvexProvider>
          <CustomAuthProvider>
            <PageTransitionWrapper>
              {children}
            </PageTransitionWrapper>
          </CustomAuthProvider>
        </ConvexProvider>
        <Toaster />
      </body>
    </html>
  );
}
