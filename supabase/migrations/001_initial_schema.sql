-- AttendEase Database Schema
-- Run this in Supabase SQL Editor

-- Classes table
create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_name text not null,
  location text not null,
  day_of_week text not null check (day_of_week in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')),
  time text not null,
  created_at timestamptz default now()
);

-- Students table
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  student_id text not null unique,
  role text not null check (role in ('student', 'admin')),
  created_at timestamptz default now()
);

create index if not exists idx_students_email on students(email);
create index if not exists idx_students_user_id on students(user_id);
create index if not exists idx_students_student_id on students(student_id);

-- Attendance records table
create table if not exists attendance_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  date text not null,
  status text not null check (status in ('present', 'absent', 'late', 'pending')),
  marked_by_student boolean default false,
  notes text,
  created_at timestamptz default now()
);

create index if not exists idx_attendance_student on attendance_records(student_id);
create index if not exists idx_attendance_class on attendance_records(class_id);
create index if not exists idx_attendance_date on attendance_records(date);
create index if not exists idx_attendance_student_class_date on attendance_records(student_id, class_id, date);

-- Absence notifications table
create table if not exists absence_notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  class_id uuid references classes(id) on delete set null,
  date text not null,
  reason text,
  acknowledged boolean default false,
  absence_type text not null check (absence_type in ('Full Day', 'Partial Day - Late', 'Partial Day - Left Early')),
  created_at timestamptz default now()
);

create index if not exists idx_absences_student on absence_notifications(student_id);

-- Enable RLS on all tables
alter table classes enable row level security;
alter table students enable row level security;
alter table attendance_records enable row level security;
alter table absence_notifications enable row level security;

-- Classes policies (everyone can read, admins can manage)
create policy "Classes are viewable by authenticated users"
  on classes for select
  to authenticated
  using (true);

create policy "Classes are insertable by admins"
  on classes for insert
  to authenticated
  with check (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

create policy "Classes are updatable by admins"
  on classes for update
  to authenticated
  using (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  )
  with check (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

create policy "Classes are deletable by admins"
  on classes for delete
  to authenticated
  using (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

-- Students policies
create policy "Students can view their own profile"
  on students for select
  to authenticated
  using (email = auth.email());

create policy "Admins can view all students"
  on students for select
  to authenticated
  using (
    exists (select 1 from students s where s.email = auth.email() and s.role = 'admin')
  );

create policy "Students can insert their own profile"
  on students for insert
  to authenticated
  with check (email = auth.email());

create policy "Admins can update any student"
  on students for update
  to authenticated
  using (
    exists (select 1 from students s where s.email = auth.email() and s.role = 'admin')
  )
  with check (
    exists (select 1 from students s where s.email = auth.email() and s.role = 'admin')
  );

create policy "Admins can delete students"
  on students for delete
  to authenticated
  using (
    exists (select 1 from students s where s.email = auth.email() and s.role = 'admin')
  );

-- Attendance records policies
create policy "Students can view their own attendance"
  on attendance_records for select
  to authenticated
  using (
    student_id in (select id from students where email = auth.email())
  );

create policy "Admins can view all attendance"
  on attendance_records for select
  to authenticated
  using (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

create policy "Admins can insert attendance"
  on attendance_records for insert
  to authenticated
  with check (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

create policy "Students can mark their own attendance"
  on attendance_records for insert
  to authenticated
  with check (
    student_id in (select id from students where email = auth.email())
  );

create policy "Admins can update attendance"
  on attendance_records for update
  to authenticated
  using (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  )
  with check (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

-- Absence notifications policies
create policy "Students can view their own absences"
  on absence_notifications for select
  to authenticated
  using (
    student_id in (select id from students where email = auth.email())
  );

create policy "Admins can view all absences"
  on absence_notifications for select
  to authenticated
  using (
    exists (select 1 from students where email = auth.email() and role = 'admin')
  );

create policy "Students can create their own absence"
  on absence_notifications for insert
  to authenticated
  with check (
    student_id in (select id from students where email = auth.email())
  );

create policy "Students can acknowledge their own absences"
  on absence_notifications for update
  to authenticated
  using (
    student_id in (select id from students where email = auth.email())
  )
  with check (
    student_id in (select id from students where email = auth.email())
  );
