import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { HumanReviewStatus } from '../../../common/enums/application.enum.js';

export class HumanOverrideDto {
  @ApiProperty({ enum: HumanReviewStatus, example: HumanReviewStatus.APPROVED })
  @IsEnum(HumanReviewStatus)
  humanReviewStatus: HumanReviewStatus;

  @ApiPropertyOptional({ example: 'Approved AI recommendation. Fast-tracked candidate to Technical Interview.' })
  @IsOptional()
  @IsString()
  humanReviewNotes?: string;
}
