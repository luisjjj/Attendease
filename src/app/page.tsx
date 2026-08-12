
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, ShieldCheck, Users, Clock, BarChart2, X } from 'lucide-react';
import { Logo } from '@/components/common/logo';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <header className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Logo />
              <div className="absolute -bottom-1 left-1/2 -translateX-1/2 w-10 h-2 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full opacity-50 blur-sm" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                AttendEase
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Modern student attendance tracking
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login?role=student" passHref>
              <Button asChild className="btn-gradient">
                <span className="text-sm font-semibold">Student Portal</span>
              </Button>
            </Link>
            <Link href="/login?role=admin" passHref>
              <Button variant="outline" asChild className="h-11 px-5">
                <span className="text-sm font-semibold">Admin Portal</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto flex flex-col items-center justify-center text-center px-4 py-10 md:py-16">
        <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 tracking-tight text-slate-900 dark:text-slate-50">
          Welcome to
          <span className="text-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent"> AttendEase</span>
        </h2>
        <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Streamline student attendance tracking with our intuitive and powerful platform.
          Perfect for educational institutions of all sizes.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-12">
          <Card className="glass-card p-6 hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-500/30 transition-all duration-300 group cursor-pointer border-slate-200/50 dark:border-slate-700/50">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Users className="h-6 w-6 text-pink-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-50">Student Portal</h3>
            <p className="text-sm text-slate-500">Mark attendance, view schedules, and track your progress.</p>
            <Link href="/login?role=student" passHref>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-pink-600 dark:text-pink-400 mt-4 group-hover:gap-3 transition-all">
                Get started →
              </span>
            </Link>
          </Card>

          <Card className="glass-card p-6 hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-500/30 transition-all duration-300 group cursor-pointer border-slate-200/50 dark:border-slate-700/50">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-rose-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <ShieldCheck className="h-6 w-6 text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-50">Admin Dashboard</h3>
            <p className="text-sm text-slate-500">Manage classes, oversee analytics, and support your students.</p>
            <Link href="/login?role=admin" passHref>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400 mt-4 group-hover:gap-3 transition-all">
                Get started →
              </span>
            </Link>
          </Card>

          <Card className="glass-card p-6 hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-500/30 transition-all duration-300 group cursor-pointer border-slate-200/50 dark:border-slate-700/50">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Clock className="h-6 w-6 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-50">Timetable Integration</h3>
            <p className="text-sm text-slate-500">Automated reminders and schedule displays for seamless attendance.</p>
            <Link href="/login?role=student" passHref>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 mt-4 group-hover:gap-3 transition-all">
                Get started →
              </span>
            </Link>
          </Card>
        </div>

        <Card className="w-full max-w-3xl p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-md border-slate-200/50 dark:border-slate-700/50 rounded-2xl shadow-sm">
          <CardTitle className="text-xl sm:text-2xl font-semibold mb-4 text-slate-900 dark:text-slate-50">
            Key Features
          </CardTitle>
          <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-300">
            {[
              "Easy Attendance Marking: Students can quickly mark their presence for classes",
              "Comprehensive Analytics: Admins get insights into attendance rates and trends",
              "Flexible Class Management: Easily add, edit, and manage class schedules",
              "Timetable Integration: Automated reminders and schedule displays",
              "Absence Notifications: Keep students informed about their absences",
            ].map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckSquare className="h-5 w-5 text-pink-500 mt-0.5 flex-shrink-0" />
                <span className="text-slate-600 dark:text-slate-300">{feature}</span>
              </li>
            ))}
          </ul>
        </Card>
      </main>

      <footer className="text-center py-8 border-t border-slate-200/30 dark:border-slate-700/30">
        <p className="text-sm text-slate-400 dark:text-slate-500">
          &copy; {new Date().getFullYear()} AttendEase. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
