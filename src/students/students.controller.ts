import {
  Controller, Post, Get, Put, Delete, Body, Param, Query, Request,
  UseGuards, UseInterceptors, UploadedFile, HttpCode, ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('teacher')
@Controller()
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Post('students')
  create(@Body() dto: CreateStudentDto, @Request() req: any) {
    return this.studentsService.create(dto, req.user.userId);
  }

  @Post('sections/:sectionId/student-uploads')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        const allowed = /\.(xlsx|xls|csv)$/i.test(file.originalname);
        cb(
          allowed
            ? null
            : new BadRequestException('Only .xlsx, .xls, or .csv files are allowed.'),
          allowed,
        );
      },
    }),
  )
  bulkUpload(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException('Spreadsheet file is required.');
    return this.studentsService.bulkUpload(file.buffer, sectionId, req.user.userId);
  }

  @Get('students')
  findAllBySection(
    @Query('sectionId', ParseIntPipe) sectionId: number,
    @Request() req: any,
  ) {
    return this.studentsService.findAllBySection(sectionId, req.user.userId);
  }

  @Get('students/:studentId')
  findOne(@Param('studentId') studentId: string, @Request() req: any) {
    return this.studentsService.findOne(studentId, req.user.userId);
  }

  @Put('students/:studentId')
  update(
    @Param('studentId') studentId: string,
    @Body() dto: UpdateStudentDto,
    @Request() req: any,
  ) {
    return this.studentsService.update(studentId, dto, req.user.userId);
  }

  @Delete('students/:studentId')
  @HttpCode(204)
  remove(@Param('studentId') studentId: string, @Request() req: any) {
    return this.studentsService.remove(studentId, req.user.userId);
  }
}