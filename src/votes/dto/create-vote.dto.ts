import { IsBoolean, IsString } from 'class-validator';

export class CreateVoteDto {
  @IsString()
  userId: string;

  @IsString()
  url: string;

  @IsBoolean()
  isUpvote: boolean;
}
