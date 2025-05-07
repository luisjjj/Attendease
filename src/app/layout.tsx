
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import ThemeRegistry from '@/theme/ThemeRegistry'; // Updated import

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
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* Removed: bg-gradient-to-br from-background to-muted/10. MUI Theme and CssBaseline will handle base background. */}
        {/* If gradient is strictly needed, it might need to be applied via MUI's CssBaseline global styles or sx on a top-level Box */}
        <ThemeRegistry>
          {children}
          <Toaster />
        </ThemeRegistry>
      </body>
    </html>
  );
}
