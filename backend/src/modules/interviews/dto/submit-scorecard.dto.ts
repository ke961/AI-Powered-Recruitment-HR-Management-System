import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Recommendation } from '../../../common/enums/interview.enum.js';

export class SubmitScorecardDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  technicalRating: number;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  behavioralRating: number;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  communicationRating: number;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  problemSolvingRating: number;

  @ApiProperty({ enum: Recommendation, example: Recommendation.STRONG_HIRE })
  @IsEnum(Recommendation)
  overallRecommendation: Recommendation;

  @ApiProperty({ example: 'Excellent problem solving skills. Wrote clean TypeScript architecture.' })
  @IsString()
  @IsNotEmpty()
  feedbackNotes: string;
}
