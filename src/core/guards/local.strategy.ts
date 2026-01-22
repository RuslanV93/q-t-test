import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../../modules/auth/application/auth.service';

export interface JwtPayload {
  userId: string;
}
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'email',
    });
  }

  async validate(email: string, password: string): Promise<JwtPayload> {
    const result = await this.authService.validateUser(email, password);

    if (result.hasErrors()) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = result.getData();

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      userId: user.id,
    };
  }
}
