import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddRecruiterNotesDto {
  @ApiProperty({ example: 'Discussed salary expectations ($130k). Ready for technical round.' })
  @IsString()
  @IsNotEmpty()
  notes: string;
}
