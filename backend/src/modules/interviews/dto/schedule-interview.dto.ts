import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InterviewType } from '../../../common/enums/interview.enum.js';

export class ScheduleInterviewDto {
  @ApiProperty({ example: 'app-uuid-here' })
  @IsString()
  @IsNotEmpty()
  applicationId: string;

  @ApiProperty({ example: 'interviewer-user-uuid-here' })
  @IsString()
  @IsNotEmpty()
  interviewerId: string;

  @ApiProperty({ enum: InterviewType, example: InterviewType.TECHNICAL })
  @IsEnum(InterviewType)
  type: InterviewType;

  @ApiProperty({ example: '2026-11-25T14:00:00.000Z' })
  @IsDateString()
  scheduledAt: string;

  @ApiPropertyOptional({ example: 45, default: 45 })
  @IsOptional()
  @IsInt()
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 'https://meet.google.com/abc-defg-hij' })
  @IsOptional()
  @IsString()
  meetingLink?: string;

  @ApiPropertyOptional({ example: 'Virtual Google Meet' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: 'Focus on distributed systems and system architecture' })
  @IsOptional()
  @IsString()
  notes?: string;
}
