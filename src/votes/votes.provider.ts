import { DataSource } from 'typeorm';
import { Vote } from './entities/vote.entity';

export const votesProviders = [
  {
    provide: 'VOTES_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Vote),
    inject: ['DATA_SOURCE'],
  },
];
