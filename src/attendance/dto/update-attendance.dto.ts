import { IsEnum } from 'class-validator';
import { AttendanceStatus } from '../attendance.entity';

export class UpdateAttendanceDto {
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}