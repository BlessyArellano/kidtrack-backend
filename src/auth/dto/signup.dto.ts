import { IsEmail, IsEnum, IsNotEmpty, Matches, MinLength } from 'class-validator';
import { UserRole } from '../../users/user.entity';

export class SignupDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  username: string;

  @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'password must contain letters and numbers',
  })
  password: string;

  @IsEnum(UserRole)
  role: UserRole;
}