import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserRepository } from '../../infrastructure/user.repository';
import { Result } from '../../../../core/common/result/result.class';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { UserEntity } from '../../domain/user.entity';
import { InternalServerErrorException, Logger } from '@nestjs/common';

export class CreateUserCommand {
  constructor(
    public email: string,
    public name: string,
    public passwordHash: string,
  ) {}
}

@CommandHandler(CreateUserCommand)
export class CreateUserUseCase implements ICommandHandler<CreateUserCommand> {
  private logger: Logger;
  constructor(
    private readonly userRepository: UserRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    this.logger = new Logger('CreateUserUseCase');
  }

  async execute(command: CreateUserCommand) {
    const { email, name, passwordHash } = command;
    try {
      const existingUser = await this.userRepository.getUserByEmailOrName(
        command.email,
        command.name,
      );

      if (existingUser) {
        return Result.conflict(
          'User with same email or name is already exists',
        );
      }

      const newUser = UserEntity.create(email, name, passwordHash);

      await this.userRepository.save(newUser);
      return Result.created();
    } catch (error) {
      const message: string =
        error instanceof Error ? error.message : (error as string);

      this.logger.error(message);
      throw new InternalServerErrorException('Something went wrong');
    }
  }
}
