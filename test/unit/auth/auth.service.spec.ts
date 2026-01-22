import { Test, TestingModule } from '@nestjs/testing';
import {
  AuthService,
  ValidatedUser,
} from '../../../src/modules/auth/application/auth.service';
import { DataSource } from 'typeorm';
import { TokenService } from '../../../src/modules/auth/application/token.service';
import { CommandBus } from '@nestjs/cqrs';
import { Result } from '../../../src/core/common/result/result.class';
import { CryptoService } from '../../../src/modules/auth/application/crypto.service';
import { UserRepository } from '../../../src/modules/user/infrastructure/user.repository';
import { RegisterInputDto } from '../../../src/modules/auth/interface/dto/input/register.input-dto';
import { UserEntity } from '../../../src/modules/user/domain/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let cryptoService: jest.Mocked<CryptoService>;
  let userRepository: jest.Mocked<UserRepository>;

  beforeEach(async () => {
    // 1. Создаем типизированные объекты моков
    const cryptoServiceMock: Partial<Record<keyof CryptoService, jest.Mock>> = {
      createHash: jest.fn(),
      comparePassword: jest.fn(),
    };

    const userRepositoryMock: Partial<Record<keyof UserRepository, jest.Mock>> =
      {
        getUserByEmailOrName: jest.fn(),
      };

    const tokenServiceMock: Partial<Record<keyof TokenService, jest.Mock>> = {
      generateAccessToken: jest.fn().mockReturnValue('jwt_token'),
    };

    const commandBusMock: Partial<Record<keyof CommandBus, jest.Mock>> = {
      execute: jest
        .fn()
        .mockResolvedValue(Result.ok<string>('created-user-uuid')),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        // Для DataSource используем пустой объект, при необходимости можно расширить
        { provide: DataSource, useValue: {} },
        {
          provide: TokenService,
          useValue: tokenServiceMock,
        },
        {
          provide: CommandBus,
          useValue: commandBusMock,
        },
        { provide: CryptoService, useValue: cryptoServiceMock },
        { provide: UserRepository, useValue: userRepositoryMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    cryptoService = module.get(CryptoService);
    userRepository = module.get(UserRepository);
  });

  it('register should return error if passwords do not match', async () => {
    const dto: RegisterInputDto = {
      email: 'test@test.com',
      name: 'User',
      password: '123',
      confirmPassword: '456',
    };

    const result = await service.register(dto);

    expect(result.isSuccess()).toBe(false);

    const errors = result.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toContain('Passwords do not match');
  });

  it('validateUser should return user id if credentials are valid', async () => {
    const mockUser = {
      id: 'u1',
      passwordHash: 'hashed_pass_from_db',
    } as UserEntity;

    userRepository.getUserByEmailOrName.mockResolvedValue(mockUser);
    cryptoService.comparePassword.mockResolvedValue(true);

    const result: Result<ValidatedUser | null> = await service.validateUser(
      'test@test.com',
      '123',
    );

    expect(result.isSuccess()).toBe(true);

    const data = result.getDataOrThrow();
    expect(data).toEqual({ id: 'u1' });
  });

  it('validateUser should return unauthorized if user not found', async () => {
    userRepository.getUserByEmailOrName.mockResolvedValue(null);

    const result = await service.validateUser('notfound@test.com', '123');

    expect(result.isSuccess()).toBe(false);
    expect(result.getStatus()).toBe('Unauthorized');
  });
});
