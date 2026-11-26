import {
  Injectable, ConflictException, UnauthorizedException,
  NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailService } from '../mail/mail.service';
import { toUserResponse } from '../common/mappers';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.userRepo.findOne({
      where: [{ username: dto.username }, { email: dto.email }],
    });
    if (existing) throw new ConflictException('Username or email already exists.');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      email: dto.email,
      username: dto.username,
      password: hashed,
      role: dto.role,
    });
    return toUserResponse(await this.userRepo.save(user));
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { username: dto.username } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid username or password.');
    }
    return {
      accessToken: this.jwtService.sign({
        sub: user.id,
        username: user.username,
        role: user.role,
      }),
    };
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found.');
    return toUserResponse(user);
  }

  // Always gives the same answer, so nobody can find out which emails have accounts.
  async requestPasswordReset(dto: RequestPasswordResetDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });

    if (user) {
      // Signed with JWT_SECRET + the current password hash:
      // it cannot be used as a login token, and it stops working once the password changes.
      const token = this.jwtService.sign(
        { sub: user.id, purpose: 'password-reset' },
        { secret: process.env.JWT_SECRET + user.password, expiresIn: '15m' },
      );
      const base = process.env.FRONTEND_URL ?? 'http://localhost:5173';
      void this.mailService.sendPasswordReset(
        user.email,
        user.username,
        `${base}/reset-password/${token}`,
      );
    }

    return { message: 'If the email is registered, a password reset link has been sent.' };
  }

  async resetPassword(token: string, dto: ResetPasswordDto) {
    const invalid = new BadRequestException('Reset token is invalid or has expired.');

    const decoded: any = this.jwtService.decode(token);
    if (!decoded || decoded.purpose !== 'password-reset') throw invalid;

    const user = await this.userRepo.findOne({ where: { id: decoded.sub } });
    if (!user) throw invalid;

    try {
      this.jwtService.verify(token, { secret: process.env.JWT_SECRET + user.password });
    } catch {
      throw invalid;
    }

    user.password = await bcrypt.hash(dto.password, 10);
    await this.userRepo.save(user);
    return { message: 'Password updated. You can now log in.' };
  }
}