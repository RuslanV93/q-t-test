import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from '../application/auth.service';
import { RegisterInputDto } from './dto/input/register.input-dto';
import { LocalAuthGuard } from '../../../core/guards/local.guard';
import {
  CurrentUser,
  CurrentUserPayload,
} from '../../../core/decorators/guard/extract-user-from-request.decorator';
import { GetMeQuery } from '../application/query-handler/get-me.query-handler';
import { QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../core/guards/jwt.guard';
import { MeSwagger } from './decorator/get-me.swagger-decorator';
import { RegistrationSwagger } from './decorator/register.swagger-decorator';
import { LoginSwagger } from './decorator/login.swagger-decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly queryBus: QueryBus,
  ) {}
  @Post('register')
  @RegistrationSwagger()
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() body: RegisterInputDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @LoginSwagger()
  login(@CurrentUser() user: CurrentUserPayload) {
    return this.authService.loginUser(user);
  }

  @Get('me')
  @MeSwagger()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser('userId') userId: string) {
    return this.queryBus.execute(new GetMeQuery(userId));
  }
}
