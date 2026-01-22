import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { typeOrmConfigOptions } from './typeorm.config';

export default new DataSource({
  ...typeOrmConfigOptions,
  migrations: ['src/database/migrations/*.ts'],
  entities: ['src/**/*.entity.ts'],
});
