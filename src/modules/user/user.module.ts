import { Module } from '@nestjs/common';
import { UserRepository } from './infrastructure/user.repository';
import { UserQueryRepository } from './infrastructure/user.query-repository';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './domain/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  providers: [CreateUserUseCase, UserRepository, UserQueryRepository],
  exports: [UserRepository, UserQueryRepository, CreateUserUseCase],
})
export class UserModule {}
