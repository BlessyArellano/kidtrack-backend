import { Entity, PrimaryColumn, Column, ManyToOne } from 'typeorm';
import { Section } from '../sections/section.entity';

@Entity()
export class Student {
  @PrimaryColumn()
  studentId: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @ManyToOne(() => Section, { eager: true, onDelete: 'CASCADE' })
  section: Section;
}