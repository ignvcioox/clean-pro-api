import { Controller, Delete, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { UsersService } from '@/src/users/users.service';
import { Auth } from '@/src/auth/decorators/auth.decorator';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Auth()
  findAllUsers() {
    return this.usersService.findAllUsers();
  }

  @Delete(':id')
  @Auth(ValidRoles.ADMIN)
  async deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.deleteUser(id);
  }
}
