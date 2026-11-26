import {
  Controller, Post, Get, Patch, Body, Param, UseGuards, Request,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller()
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('users')
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  // Max 10 login attempts per minute per client (slows brute-force guessing)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('tokens')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/me')
  getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.userId);
  }

  // Max 5 reset requests per minute per client (stops email flooding)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('password-resets')
  requestPasswordReset(@Body() dto: RequestPasswordResetDto) {
    return this.authService.requestPasswordReset(dto);
  }

  @Patch('password-resets/:resetToken')
  resetPassword(@Param('resetToken') resetToken: string, @Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(resetToken, dto);
  }
}