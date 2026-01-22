import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Matches } from 'class-validator';
import { userPasswordConstraints } from '../../../../../core/common/constraints/user.constraints';
import { IsStringWithTrim } from '../../../../../core/decorators/validation/is-string-with-trim.decorator';

export class LoginInputDto {
  @ApiProperty({
    description: 'Email address. You can enter registered email.',
    example: 'user@example.com',
  })
  @Matches(/^\S+$/, { message: 'Username or email must not contain spaces.' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    required: true,
    example: 'Password123!',
    minLength: userPasswordConstraints.minLength,
    maxLength: userPasswordConstraints.maxLength,
  })
  @IsNotEmpty()
  @IsStringWithTrim(
    userPasswordConstraints.minLength,
    userPasswordConstraints.maxLength,
  )
  @Matches(userPasswordConstraints.pattern)
  password: string;
}
