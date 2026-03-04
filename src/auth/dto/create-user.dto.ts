import {
  IsString,
  IsEmail,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  fullName: string;

  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(50)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]+$/)
  password: string;

  /* @IsOptional()
  @IsString()
  photo?: string; */

  /* @IsOptional()
  verificationCode?: string;

  @IsOptional()
  verificationCodeExpires?: Date;

  @IsOptional()
  @IsBoolean()
  isEmailVerified?: boolean; */
}
