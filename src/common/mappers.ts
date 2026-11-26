import { User } from '../users/user.entity';
import { Section } from '../sections/section.entity';
import { Student } from '../students/student.entity';
import { Attendance } from '../attendance/attendance.entity';
import { ParentStudentLink } from '../parents/parent-student-link.entity';

export const toUserResponse = (u: User) => ({
  userId: u.id,
  email: u.email,
  username: u.username,
  role: u.role,
});

export const toSectionResponse = (s: Section) => ({
  sectionId: s.id,
  sectionName: s.name,
  teacherId: s.teacher.id,
});

export const toStudentResponse = (s: Student) => ({
  studentId: s.studentId,
  firstName: s.firstName,
  lastName: s.lastName,
  sectionId: s.section.id,
});

export const toAttendanceResponse = (a: Attendance) => ({
  attendanceId: a.id,
  studentId: a.student.studentId,
  date: a.date,
  status: a.status,
});

export const toLinkResponse = (l: ParentStudentLink) => ({
  linkId: l.id,
  parentId: l.parent.id,
  studentId: l.student.studentId,
  firstName: l.student.firstName,
  lastName: l.student.lastName,
});