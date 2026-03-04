import { IsEmail, IsString, Length, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^[0-9]+$/, {
    message: 'El código de verificación debe contener solo números',
  })
  code: string;
}
