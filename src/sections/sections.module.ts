import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { Section } from './section.entity';
import { SectionsService } from './sections.service';
import { SectionsController } from './sections.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Section]),
    PassportModule,
  ],
  providers: [SectionsService],
  controllers: [SectionsController],
})
export class SectionsModule {}