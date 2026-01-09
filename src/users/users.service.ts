import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { User } from '@/src/users/entities/user.entity';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';

@Injectable()
export class UsersService {

   constructor(
      @InjectRepository(User) private readonly userRepository: Repository<User>
   ) { }

   create(createUserDto: CreateUserDto) {
      return this.userRepository.save(createUserDto);
   }

   findOneByEmail(email: string) {
      return this.userRepository.findOne({ where: { email } });
   }
}
