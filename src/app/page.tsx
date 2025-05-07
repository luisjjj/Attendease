import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, ShieldCheck, Users } from 'lucide-react';
import { Logo } from '@/components/common/logo';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Logo />
      </header>

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-6">
          Welcome to <span className="text-primary">AttendEase</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-10">
          Streamline student attendance tracking with our intuitive and powerful platform. Perfect for educational institutions of all sizes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mb-16">
          <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-accent">
            <CardHeader>
              <div className="flex items-center justify-center mb-4">
                <Users className="h-12 w-12 text-accent" />
              </div>
              <CardTitle className="text-2xl text-center">Student Portal</CardTitle>
              <CardDescription className="text-center">
                Mark your attendance, view your schedule, and track your progress.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button asChild size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                <Link href="/student/dashboard">Go to Student Portal</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary">
            <CardHeader>
               <div className="flex items-center justify-center mb-4">
                <ShieldCheck className="h-12 w-12 text-primary" />
              </div>
              <CardTitle className="text-2xl text-center">Admin Portal</CardTitle>
              <CardDescription className="text-center">
                Manage classes, oversee attendance analytics, and support your students.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/admin/dashboard">Go to Admin Portal</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 p-6 bg-card rounded-lg shadow-md w-full max-w-3xl">
          <h2 className="text-2xl font-semibold text-foreground mb-4 text-center">Key Features</h2>
          <ul className="space-y-3 text-muted-foreground text-left">
            <li className="flex items-start">
              <CheckSquare className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
              <span><strong>Easy Attendance Marking:</strong> Students can quickly mark their presence for classes.</span>
            </li>
            <li className="flex items-start">
              <CheckSquare className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
              <span><strong>Comprehensive Analytics:</strong> Admins get insights into attendance rates and trends.</span>
            </li>
            <li className="flex items-start">
              <CheckSquare className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
              <span><strong>Flexible Class Management:</strong> Easily add, edit, and manage class schedules.</span>
            </li>
            <li className="flex items-start">
              <CheckSquare className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
              <span><strong>Timetable Integration:</strong> Automated reminders and schedule displays.</span>
            </li>
             <li className="flex items-start">
              <CheckSquare className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
              <span><strong>Absence Notifications:</strong> Keep students informed about their absences.</span>
            </li>
          </ul>
        </div>
      </main>

      <footer className="py-8 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} AttendEase. All rights reserved.</p>
      </footer>
    </div>
  );
}
