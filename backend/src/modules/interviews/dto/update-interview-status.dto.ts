import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InterviewStatus } from '../../../common/enums/interview.enum.js';

export class UpdateInterviewStatusDto {
  @ApiProperty({ enum: InterviewStatus, example: InterviewStatus.COMPLETED })
  @IsEnum(InterviewStatus)
  status: InterviewStatus;

  @ApiPropertyOptional({ example: 'Candidate rescheduled due to time zone conflict' })
  @IsOptional()
  @IsString()
  notes?: string;
}
