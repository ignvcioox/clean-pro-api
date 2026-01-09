import {
   IsEmail,
   IsString,
   Matches,
   MaxLength,
   MinLength
} from 'class-validator';

export class CreateUserDto {
   @IsString()
   @MinLength(3)
   fullName: string;

   @IsString()
   @IsEmail()
   email: string;

   @IsString()
   @MinLength(6)
   @MaxLength(50)
   @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]+$/)
   password: string;
}