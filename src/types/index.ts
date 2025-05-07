
export interface Class {
  id: string;
  name: string;
  instructor: string;
  schedule: ClassScheduleEntry[];
  totalStudents?: number;
  attendanceRate?: number; // 0-100
  room: string;
}

export interface ClassScheduleEntry {
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  startTime: string; // "HH:mm" format e.g., "09:00"
  endTime: string;   // "HH:mm" format e.g., "10:30"
}

export interface Student {
  id: string;
  name: string;
  email: string;
  studentIdNumber: string; // e.g. "S12345"
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // "YYYY-MM-DD"
  status: 'present' | 'absent' | 'late' | 'pending'; // pending for classes not yet marked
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
  overallAttendance: number; // 0-100, percentage
}

export interface AbsenceNotification {
  id: string;
  studentId: string;
  classId: string;
  className: string;
  date: string; // "YYYY-MM-DD"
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
  items?: NavItem[]; // For sub-navigation
}

export type UserRole = 'student' | 'admin';
