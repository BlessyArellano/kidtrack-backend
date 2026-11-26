import { IsNotEmpty, IsEnum, Matches } from 'class-validator';
import { AttendanceStatus } from '../attendance.entity';

export class CreateAttendanceDto {
  @IsNotEmpty()
  studentId: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in YYYY-MM-DD format' })
  date: string;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}