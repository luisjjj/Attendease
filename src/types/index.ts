
export interface Class {
  id: string;
  name: string;
  instructor: string;
  schedule: ClassScheduleEntry[];
  totalStudents?: number;
  attendanceRate?: number;
  room: string;
}

export interface ClassScheduleEntry {
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  startTime: string;
  endTime: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  studentIdNumber: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'pending';
  markedByStudent?: boolean;
  notes?: string;
}

export interface StudentAttendanceSummary {
  student: Student;
  classId: string;
  className: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  overallAttendance: number;
}

export interface AbsenceNotification {
  id: string;
  studentId: string;
  classId: string;
  className: string;
  date: string;
  reason?: string;
  acknowledged: boolean;
  absenceType: 'Full Day' | 'Partial Day - Late' | 'Partial Day - Left Early';
}

export interface NavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
  external?: boolean;
  label?: string;
  description?: string;
  items?: NavItem[];
}

export type UserRole = 'student' | 'admin';

export interface SimpleUser {
  name: string;
  role: UserRole | null;
}
