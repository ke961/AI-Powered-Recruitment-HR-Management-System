import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApplicationStage } from '../../../common/enums/application.enum.js';

export class UpdateStageDto {
  @ApiProperty({ enum: ApplicationStage, example: ApplicationStage.SHORTLISTED })
  @IsEnum(ApplicationStage)
  stage: ApplicationStage;

  @ApiPropertyOptional({ example: 'Candidate demonstrated strong technical communication' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 'Lacks required cloud infrastructure experience' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
