import { IsNotEmpty } from 'class-validator';

export class LinkStudentDto {
  @IsNotEmpty()
  studentId: string;
}