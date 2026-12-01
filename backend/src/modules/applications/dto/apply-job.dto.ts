import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApplyJobDto {
  @ApiProperty({ example: 'job-uuid-here' })
  @IsString()
  @IsNotEmpty()
  jobId: string;

  @ApiProperty({ example: 'https://storage.hireflow.ai/resumes/john-doe.pdf' })
  @IsString()
  @IsNotEmpty()
  resumeUrl: string;

  @ApiPropertyOptional({ example: 'I am excited to apply for this role because...' })
  @IsOptional()
  @IsString()
  coverLetter?: string;
}
