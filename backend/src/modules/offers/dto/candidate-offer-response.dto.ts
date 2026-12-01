import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CandidateOfferResponseDto {
  @ApiProperty({ enum: ['ACCEPTED', 'DECLINED'], example: 'ACCEPTED' })
  @IsString()
  decision: 'ACCEPTED' | 'DECLINED';

  @ApiPropertyOptional({ example: 'Thank you for the opportunity! Excited to join.' })
  @IsOptional()
  @IsString()
  comments?: string;
}
