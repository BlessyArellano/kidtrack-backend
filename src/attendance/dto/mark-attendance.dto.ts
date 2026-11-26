import { IsNotEmpty, IsDateString, IsEnum } from 'class-validator';
import { AttendanceStatus } from '../attendance.entity';

export class MarkAttendanceDto {
  @IsNotEmpty()
  studentId: string;

  @IsDateString()
  date: string;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}