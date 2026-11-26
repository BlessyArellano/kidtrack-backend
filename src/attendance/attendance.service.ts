import {
  Injectable, NotFoundException, ForbiddenException,
  ConflictException, BadRequestException, Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance, AttendanceStatus } from './attendance.entity';
import { Student } from '../students/student.entity';
import { Section } from '../sections/section.entity';
import { ParentStudentLink } from '../parents/parent-student-link.entity';
import { MailService } from '../mail/mail.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { CreateAttendanceSheetDto } from './dto/create-attendance-sheet.dto';
import { toAttendanceResponse } from '../common/mappers';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  constructor(
    @InjectRepository(Attendance)
    private attendanceRepo: Repository<Attendance>,
    @InjectRepository(Student)
    private studentRepo: Repository<Student>,
    @InjectRepository(Section)
    private sectionRepo: Repository<Section>,
    @InjectRepository(ParentStudentLink)
    private linkRepo: Repository<ParentStudentLink>,
    private mailService: MailService,
  ) {}

  private async getOwnedStudent(studentId: string, teacherId: number) {
    const student = await this.studentRepo.findOne({ where: { studentId } });
    if (!student) throw new NotFoundException('Student not found.');
    if (student.section.teacher.id !== teacherId) {
      throw new ForbiddenException("You do not own this student's section.");
    }
    return student;
  }

  private async getOwnedSection(sectionId: number, teacherId: number) {
    const section = await this.sectionRepo.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found.');
    if (section.teacher.id !== teacherId) {
      throw new ForbiddenException('You do not own this section.');
    }
    return section;
  }

  // Emails every parent linked to the student, but only for late, absent, or excused.
  // A student who is present never triggers an email. Never blocks or breaks the API response.
  private async notifyParents(student: Student, status: string, date: string) {
    if (status === AttendanceStatus.PRESENT) return;

    try {
      const links = await this.linkRepo.find({
        where: { student: { studentId: student.studentId } },
      });
      const studentName = `${student.firstName} ${student.lastName}`;
      for (const link of links) {
        await this.mailService.sendAttendanceNotification(
          link.parent.email,
          studentName,
          status,
          date,
        );
      }
    } catch (error) {
      this.logger.error(`Could not notify parents: ${(error as Error).message}`);
    }
  }

  // Creates one attendance record per student in the section for the date (all present).
  // No emails are sent here, because every record starts as present.
  async generateSheet(sectionId: number, dto: CreateAttendanceSheetDto, teacherId: number) {
    await this.getOwnedSection(sectionId, teacherId);

    const existingCount = await this.attendanceRepo.count({
      where: { date: dto.date, student: { section: { id: sectionId } } },
    });
    if (existingCount > 0) {
      throw new ConflictException(
        `Section ${sectionId} already has an attendance sheet for ${dto.date}.`,
      );
    }

    const students = await this.studentRepo.find({ where: { section: { id: sectionId } } });
    if (students.length === 0) {
      throw new BadRequestException('This section has no students yet.');
    }

    const records = students.map((student) =>
      this.attendanceRepo.create({
        date: dto.date,
        status: AttendanceStatus.PRESENT,
        student,
      }),
    );
    const saved = await this.attendanceRepo.save(records);

    return {
      sectionId,
      date: dto.date,
      createdCount: saved.length,
      attendanceRecords: saved.map(toAttendanceResponse),
    };
  }

  async create(dto: CreateAttendanceDto, teacherId: number) {
    const student = await this.getOwnedStudent(dto.studentId, teacherId);

    const existing = await this.attendanceRepo.findOne({
      where: { student: { studentId: dto.studentId }, date: dto.date },
    });
    if (existing) {
      throw new ConflictException(
        'Attendance already recorded for this student on this date. Use PATCH to change it.',
      );
    }

    const record = this.attendanceRepo.create({
      date: dto.date,
      status: dto.status,
      student,
    });
    const saved = await this.attendanceRepo.save(record);

    void this.notifyParents(student, dto.status, dto.date);
    return toAttendanceResponse(saved);
  }

  async update(attendanceId: number, dto: UpdateAttendanceDto, teacherId: number) {
    const record = await this.attendanceRepo.findOne({ where: { id: attendanceId } });
    if (!record) throw new NotFoundException('Attendance record not found.');
    if (record.student.section.teacher.id !== teacherId) {
      throw new ForbiddenException("You do not own this student's section.");
    }
    if (record.status === dto.status) {
      throw new BadRequestException(`Attendance is already marked as ${dto.status}.`);
    }

    record.status = dto.status;
    const saved = await this.attendanceRepo.save(record);

    void this.notifyParents(record.student, saved.status, saved.date);
    return toAttendanceResponse(saved);
  }

  async getSectionRecords(sectionId: number, date: string | undefined, teacherId: number) {
    await this.getOwnedSection(sectionId, teacherId);
    if (date && !DATE_PATTERN.test(date)) {
      throw new BadRequestException('date must be in YYYY-MM-DD format.');
    }

    const where: any = { student: { section: { id: sectionId } } };
    if (date) where.date = date;

    const records = await this.attendanceRepo.find({ where, order: { date: 'DESC' } });
    return records.map(toAttendanceResponse);
  }

  async getStudentRecords(studentId: string, user: { userId: number; role: string }) {
    if (user.role === 'teacher') {
      await this.getOwnedStudent(studentId, user.userId);
    } else {
      const link = await this.linkRepo.findOne({
        where: { parent: { id: user.userId }, student: { studentId } },
      });
      if (!link) throw new ForbiddenException('You are not linked to this student.');
    }

    const records = await this.attendanceRepo.find({
      where: { student: { studentId } },
      order: { date: 'DESC' },
    });
    return records.map(toAttendanceResponse);
  }
}