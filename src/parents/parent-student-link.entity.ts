import { Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Student } from '../students/student.entity';

@Entity()
export class ParentStudentLink {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  parent: User;

  @ManyToOne(() => Student, { eager: true, onDelete: 'CASCADE' })
  student: Student;
}