import { ConfigService } from '@nestjs/config';
import { AppConfig } from 'src/config/interfaces/config.interface';
import { DataSource } from 'typeorm';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async (configService: ConfigService<AppConfig>) => {
      const config = configService.get('config.database', {
        infer: true,
      });
      if (!config) {
        throw new Error('Database configuration not found');
      }
      const dataSource = new DataSource({
        type: 'mysql',
        host: config.host,
        port: config.port,
        username: config.username,
        password: config.password,
        database: config.name,
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: true,
      });

      return dataSource.initialize();
    },
    inject: [ConfigService],
  },
];
