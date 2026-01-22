import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches } from 'class-validator';
import {
  userNameConstraints,
  userPasswordConstraints,
} from '../../../../../core/common/constraints/user.constraints';

export class RegisterInputDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'John_Doe',
    description: `Username (allowed characters: a-z, A-Z, 0-9, _ and -). Length: ${userNameConstraints.minLength}-${userNameConstraints.maxLength}`,
    minLength: userNameConstraints.minLength,
    maxLength: userNameConstraints.maxLength,
    pattern: userNameConstraints.pattern.source,
  })
  @IsString()
  @Matches(userNameConstraints.pattern)
  name: string;

  @ApiProperty({
    example: 'Password123!',
    description: `Password must contain at least one uppercase letter, one lowercase letter, and one number. Length: ${userPasswordConstraints.minLength}-${userPasswordConstraints.maxLength}`,
    minLength: userPasswordConstraints.minLength,
    maxLength: userPasswordConstraints.maxLength,
    pattern: userPasswordConstraints.pattern.source,
  })
  @Matches(userPasswordConstraints.pattern)
  password: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Must match the password field',
  })
  @IsString()
  confirmPassword: string;
}
