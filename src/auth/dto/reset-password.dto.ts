import { Matches, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'password must contain letters and numbers',
  })
  password: string;
}