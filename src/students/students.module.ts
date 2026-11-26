import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { Student } from './student.entity';
import { Section } from '../sections/section.entity';
import { Attendance } from '../attendance/attendance.entity';
import { StudentsService } from './students.service';
import { StudentsController } from './students.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, Section, Attendance]),
    PassportModule,
  ],
  providers: [StudentsService],
  controllers: [StudentsController],
})
export class StudentsModule {}