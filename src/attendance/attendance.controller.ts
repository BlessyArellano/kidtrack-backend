import {
  Controller, Post, Get, Patch, Body, Param, Query, Request,
  UseGuards, ParseIntPipe,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { CreateAttendanceSheetDto } from './dto/create-attendance-sheet.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Roles('teacher')
  @Post('sections/:sectionId/attendance-sheets')
  generateSheet(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() dto: CreateAttendanceSheetDto,
    @Request() req: any,
  ) {
    return this.attendanceService.generateSheet(sectionId, dto, req.user.userId);
  }

  @Roles('teacher')
  @Post('attendance-records')
  create(@Body() dto: CreateAttendanceDto, @Request() req: any) {
    return this.attendanceService.create(dto, req.user.userId);
  }

  @Roles('teacher')
  @Patch('attendance-records/:attendanceId')
  update(
    @Param('attendanceId', ParseIntPipe) attendanceId: number,
    @Body() dto: UpdateAttendanceDto,
    @Request() req: any,
  ) {
    return this.attendanceService.update(attendanceId, dto, req.user.userId);
  }

  @Roles('teacher')
  @Get('sections/:sectionId/attendance-records')
  getSectionRecords(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Query('date') date: string | undefined,
    @Request() req: any,
  ) {
    return this.attendanceService.getSectionRecords(sectionId, date, req.user.userId);
  }

  @Roles('teacher', 'parent')
  @Get('students/:studentId/attendance-records')
  getStudentRecords(@Param('studentId') studentId: string, @Request() req: any) {
    return this.attendanceService.getStudentRecords(studentId, req.user);
  }
}