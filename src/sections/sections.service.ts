import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Section } from './section.entity';
import { CreateSectionDto } from './dto/create-section.dto';
import { User } from '../users/user.entity';
import { toSectionResponse } from '../common/mappers';

@Injectable()
export class SectionsService {
  constructor(
    @InjectRepository(Section)
    private sectionRepo: Repository<Section>,
  ) {}

  async create(dto: CreateSectionDto, teacherId: number) {
    const section = this.sectionRepo.create({
      name: dto.sectionName,
      teacher: { id: teacherId } as User,
    });
    return toSectionResponse(await this.sectionRepo.save(section));
  }

  async findAllByTeacher(teacherId: number) {
    const sections = await this.sectionRepo.find({ where: { teacher: { id: teacherId } } });
    return sections.map(toSectionResponse);
  }

  private async findOneOwned(id: number, teacherId: number) {
    const section = await this.sectionRepo.findOne({ where: { id } });
    if (!section) throw new NotFoundException('Section not found.');
    if (section.teacher.id !== teacherId) {
      throw new ForbiddenException('You do not own this section.');
    }
    return section;
  }

  async findOne(id: number, teacherId: number) {
    return toSectionResponse(await this.findOneOwned(id, teacherId));
  }

  async update(id: number, teacherId: number, dto: CreateSectionDto) {
    const section = await this.findOneOwned(id, teacherId);
    section.name = dto.sectionName;
    return toSectionResponse(await this.sectionRepo.save(section));
  }

  async remove(id: number, teacherId: number) {
    const section = await this.findOneOwned(id, teacherId);
    await this.sectionRepo.remove(section);
  }
}