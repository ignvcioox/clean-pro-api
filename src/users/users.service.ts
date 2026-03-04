import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { PrismaService } from '@/src/prisma/prisma.service';

import { ValidRoles } from '@/src/common/enums/valid-roles.enum';
import { PaginationDto } from '@/src/common/dto/pagination.dto';

import type { User } from '@/src/common/interfaces/user.interface';
import type { Prisma, User as PrismaUserModule } from 'generated/prisma';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    return this.prisma.user.create({ data: createUserDto });
  }

  async findOneById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async findAllUsers(paginationDto: PaginationDto) {
    return this.getUsersByRole(paginationDto, ValidRoles.USER);
  }

  async findAllAdmins(paginationDto: PaginationDto) {
    return this.getUsersByRole(paginationDto, ValidRoles.ADMIN);
  }

  async update(id: string, updateData: Partial<PrismaUserModule>) {
    return this.prisma.user.update({ where: { id }, data: updateData });
  }

  /**
   * Elimina un usuario por su ID.
   * Valida que el solicitante sea Administrador o el dueño de la cuenta.
   * @param currenUser - Usuario autenticado que realiza la petición.
   * @throws {ForbiddenException} - Si el usuario no tiene permisos para eliminar la cuenta.
   * @throws {InternalServerErrorException} - Si el usuario no se pudo eliminar por un error del servidor.
   */
  async deleteUser(id: string, currentUser: User) {
    const userToDelete = await this.findOneById(id);

    const isAdmin = currentUser.roles.includes(ValidRoles.ADMIN);
    const isOwner = currentUser.id === userToDelete.id;

    if (!isAdmin && !isOwner)
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta cuenta.',
      );

    try {
      await this.prisma.user.delete({ where: { id } });
      return {
        id,
        message: 'Usuario eliminado exitosamente',
      };
    } catch (error) {
      this.logger.error(`Hubo un error al eliminar el usuario ${id}`, error);
      throw new InternalServerErrorException(
        'No se pudo eliminar el usuario. Por favor, inténtalo de nuevo más tarde.',
      );
    }
  }

  /**
   * Elimina usuarios no verificados cuyos códigos de verificación han expirado.
   * @returns {Promise<number>} Número de usuarios eliminados.
   */
  async deleteUnverifiedExpiredUsers() {
    const { count } = await this.prisma.user.deleteMany({
      where: {
        isEmailVerified: false,
        verificationCodeExpires: { lt: new Date() },
      },
    });
    return count;
  }

  // Tarea que se ejecuta cada hora para limpiar usuarios no verificados cuyo código de verificación ha expirado.
  @Cron(CronExpression.EVERY_HOUR)
  async cleanExpiredUnverifiedUsers() {
    try {
      const deletedCount = await this.deleteUnverifiedExpiredUsers();
      if (deletedCount > 0)
        this.logger.warn(
          `Se eliminaron ${deletedCount} usuarios no verificados con códigos expirados.`,
        );
    } catch (error) {
      this.logger.error(
        'Hubo un error al eliminar usuarios no verificados expirados',
        error,
      );
    }
  }

  private async getUsersByRole(paginationDto: PaginationDto, role: ValidRoles) {
    const { limit = 5, offset = 0, term } = paginationDto;

    const baseFilter: Prisma.UserWhereInput = {
      roles: { has: role },
    };

    const where: Prisma.UserWhereInput = term
      ? {
          AND: [
            baseFilter,
            {
              OR: [
                { fullName: { contains: term, mode: 'insensitive' } },
                { email: { contains: term, mode: 'insensitive' } },
              ],
            },
          ],
        }
      : baseFilter;

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          roles: true,
          isActive: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      meta: {
        count: total,
        pages: Math.ceil(total / limit),
      },
      users,
    };
  }
}
