import {
  Controller, Post, Get, Delete, Body, Param, Request,
  UseGuards, HttpCode, ParseIntPipe,
} from '@nestjs/common';
import { ParentsService } from './parents.service';
import { LinkStudentDto } from './dto/link-student.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('parent')
@Controller('student-links')
export class ParentsController {
  constructor(private parentsService: ParentsService) {}

  @Post()
  linkStudent(@Body() dto: LinkStudentDto, @Request() req: any) {
    return this.parentsService.linkStudent(dto, req.user.userId);
  }

  @Get()
  getLinkedStudents(@Request() req: any) {
    return this.parentsService.getLinkedStudents(req.user.userId);
  }

  @Delete(':linkId')
  @HttpCode(204)
  unlink(@Param('linkId', ParseIntPipe) linkId: number, @Request() req: any) {
    return this.parentsService.unlink(linkId, req.user.userId);
  }
}