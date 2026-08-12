
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, ShieldCheck, Users } from 'lucide-react';
import { Logo } from '@/components/common/logo';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Logo />
      </header>

      <main className="flex-grow container mx-auto flex flex-col items-center justify-center text-center px-4 py-10 md:py-12">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
          Welcome to <span className="text-primary">AttendEase</span>
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
          Streamline student attendance tracking with our intuitive and powerful platform. Perfect for educational institutions of all sizes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mb-12">
          <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-transparent hover:border-accent rounded-2xl">
            <CardHeader className="items-center pb-3 pt-6">
              <Users size={48} className="mb-4 text-accent" />
              <CardTitle className="text-2xl">Student Portal</CardTitle>
              <CardDescription className="text-center mt-1 px-2">
                Mark your attendance, view your schedule, and track your progress.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-center items-center pt-2 pb-6">
              <Button asChild size="lg" className="mt-auto w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/login?role=student">Go to Student Portal</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-transparent hover:border-primary rounded-2xl">
            <CardHeader className="items-center pb-3 pt-6">
              <ShieldCheck size={48} className="mb-4 text-primary" />
              <CardTitle className="text-2xl">Admin Portal</CardTitle>
              <CardDescription className="text-center mt-1 px-2">
                Manage classes, oversee attendance analytics, and support your students.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-center items-center pt-2 pb-6">
              <Button asChild size="lg" className="mt-auto w-full sm:w-auto">
                <Link href="/login?role=admin">Go to Admin Portal</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="w-full max-w-3xl p-6 sm:p-8 bg-card shadow-xl rounded-2xl">
          <CardTitle className="text-2xl sm:text-3xl mb-6 text-center font-semibold">
            Key Features
          </CardTitle>
          <ul className="space-y-4 text-left">
            {[
              "Easy Attendance Marking: Students can quickly mark their presence for classes.",
              "Comprehensive Analytics: Admins get insights into attendance rates and trends.",
              "Flexible Class Management: Easily add, edit, and manage class schedules.",
              "Timetable Integration: Automated reminders and schedule displays.",
              "Absence Notifications: Keep students informed about their absences."
            ].map((feature, index) => (
              <li key={index} className="flex items-start">
                <CheckSquare size={24} className="text-primary mr-4 mt-0.5 flex-shrink-0" />
                <span className="text-base text-muted-foreground">
                  <span className="font-semibold text-foreground">{feature.split(':')[0]}:</span>
                  {feature.substring(feature.indexOf(':') + 1)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </main>

      <footer className="text-center py-8 border-t">
        <p className="text-muted-foreground">
          &copy; {new Date().getFullYear()} AttendEase. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
