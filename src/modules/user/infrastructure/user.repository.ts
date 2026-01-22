import { Injectable } from '@nestjs/common';
import { EntityManager, Repository } from 'typeorm';
import { UserEntity } from '../domain/user.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async getUserByEmailOrName(
    email?: string,
    name?: string,
    manager?: EntityManager,
  ) {
    const repo = manager
      ? manager.getRepository(UserEntity)
      : this.userRepository;

    const query = repo.createQueryBuilder('user');

    if (email && name) {
      query.where('user.email = :email OR user.name = :name', { email, name });
    } else if (email) {
      query.where('user.email = :email', { email });
    } else if (name) {
      query.where('user.name = :name', { name });
    } else {
      return null;
    }

    return query.getOne();
  }

  async getById(id: string, manager?: EntityManager) {
    if (manager) {
      const repository = manager.getRepository(UserEntity);
      return repository.findOneBy({ id });
    }
    return this.userRepository.findOneBy({ id });
  }

  async save(userEntity: UserEntity, manager?: EntityManager) {
    if (manager) {
      const repository = manager.getRepository(UserEntity);
      return repository.save(userEntity);
    }
    return this.userRepository.save(userEntity);
  }
}
