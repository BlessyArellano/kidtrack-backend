import {
  Injectable, NotFoundException, ConflictException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParentStudentLink } from './parent-student-link.entity';
import { Student } from '../students/student.entity';
import { LinkStudentDto } from './dto/link-student.dto';
import { toLinkResponse } from '../common/mappers';

@Injectable()
export class ParentsService {
  constructor(
    @InjectRepository(ParentStudentLink)
    private linkRepo: Repository<ParentStudentLink>,
    @InjectRepository(Student)
    private studentRepo: Repository<Student>,
  ) {}

  async linkStudent(dto: LinkStudentDto, parentId: number) {
    const student = await this.studentRepo.findOne({ where: { studentId: dto.studentId } });
    if (!student) throw new NotFoundException('Student not found.');

    const existing = await this.linkRepo.findOne({
      where: { parent: { id: parentId }, student: { studentId: dto.studentId } },
    });
    if (existing) throw new ConflictException('You are already linked to this student.');

    const link = this.linkRepo.create({
      parent: { id: parentId } as any,
      student,
    });
    const saved = await this.linkRepo.save(link);
    return { linkId: saved.id, parentId, studentId: student.studentId };
  }

  async getLinkedStudents(parentId: number) {
    const links = await this.linkRepo.find({ where: { parent: { id: parentId } } });
    return links.map(toLinkResponse);
  }

  async unlink(linkId: number, parentId: number) {
    const link = await this.linkRepo.findOne({ where: { id: linkId } });
    if (!link) throw new NotFoundException('Link not found.');
    if (link.parent.id !== parentId) {
      throw new ForbiddenException('You can only remove your own links.');
    }
    await this.linkRepo.remove(link);
  }
}