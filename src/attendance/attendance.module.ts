import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { Attendance } from './attendance.entity';
import { Student } from '../students/student.entity';
import { Section } from '../sections/section.entity';
import { ParentStudentLink } from '../parents/parent-student-link.entity';
import { MailModule } from '../mail/mail.module';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Attendance, Student, Section, ParentStudentLink]),
    PassportModule,
    MailModule,
  ],
  providers: [AttendanceService],
  controllers: [AttendanceController],
})
export class AttendanceModule {}