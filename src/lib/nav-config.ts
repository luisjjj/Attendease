import type { NavItem, UserRole } from '@/types';
import {
  LayoutGrid,
  CalendarDays,
  ListX,
  BarChartBig,
  BookOpenText,
  UsersRound,
  ListChecks,
  PieChart,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export const mainNavItems: Record<UserRole, NavItem[]> = {
  student: [
    {
      title: 'Dashboard',
      href: '/student/dashboard',
      icon: LayoutGrid,
      description: 'View your classes and mark attendance.',
    },
    {
      title: 'My Schedule',
      href: '/student/schedule',
      icon: CalendarDays,
      description: 'Your weekly class timetable.',
    },
    {
      title: 'My Absences',
      href: '/student/absences',
      icon: ListX,
      description: 'Track your recorded absences.',
    },
  ],
  admin: [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: BarChartBig,
      description: 'Overall attendance analytics.',
    },
    {
      title: 'Manage Classes',
      href: '/admin/classes',
      icon: BookOpenText,
      description: 'Add, edit, or remove classes.',
    },
    {
      title: 'Manage Students',
      href: '/admin/students',
      icon: UsersRound,
      description: 'View and manage student records.',
    },
    {
      title: 'Attendance Records',
      href: '/admin/records',
      icon: ListChecks,
      description: 'Detailed attendance logs for all classes.',
    },
    {
      title: 'Absence Analytics',
      href: '/admin/analytics/absences',
      icon: PieChart,
      description: 'Analyze student absence patterns.',
    },
  ],
};

export const userNavItems: NavItem[] = [
  {
    title: 'Profile',
    href: '/profile',
    icon: Settings,
  },
  {
    title: 'Log out',
    href: '/logout', // This would typically trigger a logout function
    icon: UsersRound, // Placeholder, LogOut icon might be better but it's not available.
  }
];

// A simple function to get navigation items based on role (simulated)
export const getNavItems = (pathname: string): NavItem[] => {
  if (pathname.startsWith('/admin')) {
    return mainNavItems.admin;
  }
  if (pathname.startsWith('/student')) {
    return mainNavItems.student;
  }
  return []; // Default for non-app pages or if role is undetermined
};
