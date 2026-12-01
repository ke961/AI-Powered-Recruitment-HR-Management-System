import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OfferStatus } from '../../../common/enums/offer.enum.js';

export class UpdateOfferStatusDto {
  @ApiProperty({ enum: OfferStatus, example: OfferStatus.APPROVED })
  @IsEnum(OfferStatus)
  status: OfferStatus;
}
