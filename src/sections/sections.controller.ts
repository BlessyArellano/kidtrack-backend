import {
  Controller, Post, Get, Patch, Delete, Body, Param, Request,
  UseGuards, HttpCode, ParseIntPipe,
} from '@nestjs/common';
import { SectionsService } from './sections.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('teacher')
@Controller('sections')
export class SectionsController {
  constructor(private sectionsService: SectionsService) {}

  @Post()
  create(@Body() dto: CreateSectionDto, @Request() req: any) {
    return this.sectionsService.create(dto, req.user.userId);
  }

  @Get()
  findAll(@Request() req: any) {
    return this.sectionsService.findAllByTeacher(req.user.userId);
  }

  @Get(':sectionId')
  findOne(@Param('sectionId', ParseIntPipe) sectionId: number, @Request() req: any) {
    return this.sectionsService.findOne(sectionId, req.user.userId);
  }

  @Patch(':sectionId')
  update(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() dto: CreateSectionDto,
    @Request() req: any,
  ) {
    return this.sectionsService.update(sectionId, req.user.userId, dto);
  }

  @Delete(':sectionId')
  @HttpCode(204)
  remove(@Param('sectionId', ParseIntPipe) sectionId: number, @Request() req: any) {
    return this.sectionsService.remove(sectionId, req.user.userId);
  }
}