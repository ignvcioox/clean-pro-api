import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Controller, Delete, Get, Param, Query } from '@nestjs/common';

import { Auth } from '@/src/auth/decorators/auth.decorator';
import { GetUser } from '@/src/auth/decorators/get-user.decorator';
import { UsersService } from '@/src/users/users.service';

import { PaginationDto } from '@/src/common/dto/pagination.dto';

import { ValidRoles } from '@/src/common/enums/valid-roles.enum';
import { CustomUUIDPipe } from '@/src/common/pipes/id-validator.pipe';

import {
  ApiDeleteUsersDocs,
  ApiFindAllUsersDocs,
} from '@/src/users/docs/users.swagger';

import type { User } from '@/src/common/interfaces/user.interface';

@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Retorna una lista de todos los usuarios registrados en el sistema.
  @Get()
  @Auth()
  @ApiFindAllUsersDocs()
  findAllUsers(@Query() paginationDto: PaginationDto) {
    return this.usersService.findAllUsers(paginationDto);
  }

  @Get('admins')
  @Auth(ValidRoles.ADMIN)
  findAllAdmins(@Query() paginationDto: PaginationDto) {
    return this.usersService.findAllAdmins(paginationDto);
  }

  // El usuario con el rol de ADMIN o el propietario de la cuenta, puede eliminar un usuario específico mediante su UUID.
  @Delete(':id')
  @Auth(ValidRoles.ADMIN, ValidRoles.USER)
  @ApiDeleteUsersDocs()
  async deleteUser(
    @Param('id', CustomUUIDPipe) id: string,
    @GetUser() user: User,
  ) {
    return this.usersService.deleteUser(id, user);
  }
}
