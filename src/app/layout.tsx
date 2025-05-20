
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { PageTransitionWrapper } from '@/components/layout/page-transition-wrapper';
// import { FirebaseAuthProvider } from '@/providers/firebase-auth-provider'; // Old provider
import { CustomAuthProvider } from '@/providers/custom-auth-provider'; // New PIN Auth Provider

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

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
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gradient-to-br from-background to-muted/10 text-foreground`}>
        <CustomAuthProvider> {/* Use new CustomAuthProvider */}
          <PageTransitionWrapper>
            {children}
          </PageTransitionWrapper>
        </CustomAuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
