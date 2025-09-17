import {
  Controller,
  Post,
  Body,
  Req,
  HttpCode,
  Get,
  Query,
} from '@nestjs/common';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { VoteInfoDto } from './dto/vote-info.dto';

@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post('vote')
  @HttpCode(201)
  vote(@Body() createVoteDto: CreateVoteDto, @Req() req: Request) {
    return this.votesService.vote(
      createVoteDto,
      req.headers['x-forwarded-for'] as string,
    );
  }

  @Post('info')
  @HttpCode(200)
  info(@Body() info: VoteInfoDto) {
    return this.votesService.info(info);
  }

  @Post('detail')
  @HttpCode(200)
  detail(@Query('page') page: number, @Body() info: VoteInfoDto) {
    return this.votesService.detail(Number(page || '1'), info);
  }

  @Get('upvote-rank')
  @HttpCode(200)
  upvoteRank() {
    return this.votesService.upvoteRank();
  }

  @Get('downvote-rank')
  @HttpCode(200)
  downvoteRank() {
    return this.votesService.downvoteRank();
  }

  @Get('vote-rank')
  @HttpCode(200)
  voteRank() {
    return this.votesService.voteRank();
  }
}
