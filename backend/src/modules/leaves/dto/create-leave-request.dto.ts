import { IsDateString, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LeaveTypeEnum } from './leave-type.enum.js';

export class CreateLeaveRequestDto {
  @ApiProperty({ enum: LeaveTypeEnum, example: LeaveTypeEnum.ANNUAL })
  @IsEnum(LeaveTypeEnum)
  leaveType: LeaveTypeEnum;

  @ApiProperty({ example: '2026-12-20T00:00:00.000Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-12-23T00:00:00.000Z' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: 'Family holiday travel' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
