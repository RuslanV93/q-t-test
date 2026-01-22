import { Injectable } from '@nestjs/common';
import { RegisterInputDto } from '../interface/dto/input/register.input-dto';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { CommandBus } from '@nestjs/cqrs';
import { CreateUserCommand } from '../../user/application/use-cases/create-user.use-case';
import { CryptoService } from './crypto.service';
import { Result } from '../../../core/common/result/result.class';
import { UserRepository } from '../../user/infrastructure/user.repository';
import { UserEntity } from '../../user/domain/user.entity';
import { CurrentUserPayload } from '../../../core/decorators/guard/extract-user-from-request.decorator';
import { TokenService } from './token.service';

export interface ValidatedUser {
  id: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectDataSource() private dataSource: DataSource,
    private readonly commandBus: CommandBus,
    private readonly cryptoService: CryptoService,
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
  ) {}
  async register(dto: RegisterInputDto) {
    if (dto.password !== dto.confirmPassword) {
      return Result.validationError(
        'Passwords do not match with pass confirmation field',
        'Password',
      );
    }
    const passwordHash = await this.cryptoService.createHash(dto.password);

    const result: Result = await this.commandBus.execute(
      new CreateUserCommand(dto.email, dto.name, passwordHash),
    );

    return result;
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<Result<ValidatedUser | null>> {
    const user: UserEntity | null =
      await this.userRepository.getUserByEmailOrName(email);

    if (!user) {
      return Result.unauthorized('Invalid credentials');
    }

    const passwordIsMatch = await this.cryptoService.comparePassword(
      password,
      user.passwordHash,
    );

    if (!passwordIsMatch) {
      return Result.unauthorized('Invalid credentials');
    }

    return Result.ok({
      id: user.id,
    });
  }

  loginUser(user: CurrentUserPayload) {
    const { userId } = user;

    const token = this.tokenService.generateAccessToken(userId);

    return Result.ok({ accessToken: token });
  }
}
