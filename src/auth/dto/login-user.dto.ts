import { ApiProperty } from '@nestjs/swagger';

import {
   IsEmail,
   IsString,
   Matches,
   MaxLength,
   MinLength
} from 'class-validator';

// DTO para el login del usuario con validaciones y documentación Swagger

export class LoginUserDto {
   @ApiProperty({
      example: 'benja@google.com',
      description: 'The email of the user to login',
   })
   @IsString()
   @IsEmail()
   email: string;

   @ApiProperty({
      example: 'StrongP@ssw0rd!',
      description: 'The password of the user to login min 6 chars, uppercase, lowercase, number, symbol',
      minLength: 6,
      maxLength: 50
   })
   @IsString()
   @MinLength(6)
   @MaxLength(50)
   @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]+$/, {
      message: 'Credenciales inválidas.'
   })
   password: string;
}