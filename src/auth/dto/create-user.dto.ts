import { ApiProperty } from '@nestjs/swagger';

import {
   IsEmail,
   IsOptional,
   IsString,
   Matches,
   MaxLength,
   MinLength
} from 'class-validator';


// DTO para el registo del usuario con validaciones y documentación Swagger

export class CreateUserDto {
   @ApiProperty({
      example: 'Benjamín López',
      description: 'The full name of the user',
      minLength: 3,
      maxLength: 50
   })
   @IsString()
   @MinLength(3)
   @MaxLength(50)
   fullName: string;

   @ApiProperty({
      example: 'benja@google.com',
      description: 'The email of the user',
   })
   @IsString()
   @IsEmail()
   email: string;

   @ApiProperty({
      example: 'Str0ngP@ssw0rd!',
      description: 'The password of the user to login min 6 chars, uppercase, lowercase, number, symbol',
      minLength: 6,
      maxLength: 50,
   })
   @IsString()
   @MinLength(6)
   @MaxLength(50)
   @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]+$/)
   password?: string;

   @IsOptional()
   @IsString()
   photo?: string;

   @IsOptional()
   @IsString()
   region?: string;
}