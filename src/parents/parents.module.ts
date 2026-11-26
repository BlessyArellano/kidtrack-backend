import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { ParentStudentLink } from './parent-student-link.entity';
import { Student } from '../students/student.entity';
import { ParentsService } from './parents.service';
import { ParentsController } from './parents.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ParentStudentLink, Student]),
    PassportModule,
  ],
  providers: [ParentsService],
  controllers: [ParentsController],
})
export class ParentsModule {}