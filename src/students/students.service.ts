import {
  Injectable, NotFoundException, ConflictException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { Student } from './student.entity';
import { Section } from '../sections/section.entity';
import { Attendance, AttendanceStatus } from '../attendance/attendance.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { toStudentResponse } from '../common/mappers';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentRepo: Repository<Student>,
    @InjectRepository(Section)
    private sectionRepo: Repository<Section>,
    @InjectRepository(Attendance)
    private attendanceRepo: Repository<Attendance>,
  ) {}

  private async getOwnedSection(sectionId: number, teacherId: number) {
    const section = await this.sectionRepo.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found.');
    if (section.teacher.id !== teacherId) {
      throw new ForbiddenException('You do not own this section.');
    }
    return section;
  }

  private async findOneOwned(studentId: string, teacherId: number) {
    const student = await this.studentRepo.findOne({ where: { studentId } });
    if (!student) throw new NotFoundException('Student not found.');
    if (student.section.teacher.id !== teacherId) {
      throw new ForbiddenException("You do not own this student's section.");
    }
    return student;
  }

  async create(dto: CreateStudentDto, teacherId: number) {
    await this.getOwnedSection(dto.sectionId, teacherId);

    const existing = await this.studentRepo.findOne({ where: { studentId: dto.studentId } });
    if (existing) throw new ConflictException('Student ID already exists.');

    const student = this.studentRepo.create({
      studentId: dto.studentId,
      firstName: dto.firstName,
      lastName: dto.lastName,
      section: { id: dto.sectionId } as any,
    });
    return toStudentResponse(await this.studentRepo.save(student));
  }

  async findAllBySection(sectionId: number, teacherId: number) {
    await this.getOwnedSection(sectionId, teacherId);
    const students = await this.studentRepo.find({ where: { section: { id: sectionId } } });
    return students.map(toStudentResponse);
  }

  async findOne(studentId: string, teacherId: number) {
    return toStudentResponse(await this.findOneOwned(studentId, teacherId));
  }

  async update(studentId: string, dto: UpdateStudentDto, teacherId: number) {
    const student = await this.findOneOwned(studentId, teacherId);
    await this.getOwnedSection(dto.sectionId, teacherId);

    student.firstName = dto.firstName;
    student.lastName = dto.lastName;
    student.section = { id: dto.sectionId } as any;
    return toStudentResponse(await this.studentRepo.save(student));
  }

  async remove(studentId: string, teacherId: number) {
    const student = await this.findOneOwned(studentId, teacherId);
    await this.studentRepo.remove(student);
  }

  async bulkUpload(buffer: Buffer, sectionId: number, teacherId: number) {
    await this.getOwnedSection(sectionId, teacherId);

    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet);

    const created: Student[] = [];
    const skipped: string[] = [];

    for (const row of rows) {
      const studentId = String(row['Student ID'] ?? '').trim();
      const firstName = String(row['First Name'] ?? '').trim();
      const lastName = String(row['Last Name'] ?? '').trim();

      if (!studentId || !firstName || !lastName) continue;

      const existing = await this.studentRepo.findOne({ where: { studentId } });
      if (existing) {
        skipped.push(studentId);
        continue;
      }

      const student = this.studentRepo.create({
        studentId,
        firstName,
        lastName,
        section: { id: sectionId } as any,
      });
      created.push(await this.studentRepo.save(student));
    }

    // Masterlist attendance: create today's sheet (all present) for the new students.
    // No emails are sent here.
    if (created.length > 0) {
      const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
      const records = created.map((student) =>
        this.attendanceRepo.create({
          date: today,
          status: AttendanceStatus.PRESENT,
          student,
        }),
      );
      await this.attendanceRepo.save(records);
    }

    return {
      createdCount: created.length,
      skippedCount: skipped.length,
      skippedIds: skipped,
      students: created.map(toStudentResponse),
    };
  }
}