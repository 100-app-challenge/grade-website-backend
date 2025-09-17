import { IsString } from 'class-validator';

export class VoteInfoDto {
  @IsString()
  userId: string;

  @IsString()
  url: string;
}
