import { Module } from '@nestjs/common';
import { VotesService } from './votes.service';
import { VotesController } from './votes.controller';
import { DatabaseModule } from 'src/database/database.module';
import { votesProviders } from './votes.provider';

@Module({
  imports: [DatabaseModule],
  controllers: [VotesController],
  providers: [...votesProviders, VotesService],
})
export class VotesModule {}
