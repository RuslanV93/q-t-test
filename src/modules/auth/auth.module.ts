import { Module } from '@nestjs/common';
import { AuthController } from './interface/auth.controller';
import { AuthService } from './application/auth.service';
import { TokenService } from './application/token.service';
import { CryptoService } from './application/crypto.service';
import { GetMeHandler } from './application/query-handler/get-me.query-handler';
import { UserModule } from '../user/user.module';
import { UserEntity } from '../user/domain/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../core/guards/jwt.strategy';
import { LocalStrategy } from '../../core/guards/local.strategy';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
    UserModule,
    TypeOrmModule.forFeature([UserEntity]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    CryptoService,
    GetMeHandler,
    JwtStrategy,
    LocalStrategy,
  ],
})
export class AuthModule {}
