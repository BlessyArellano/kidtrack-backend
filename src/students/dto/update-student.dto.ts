import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateStudentDto {
  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsNumber()
  sectionId: number;
}