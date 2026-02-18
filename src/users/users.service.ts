import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '@/src/prisma/prisma.service';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { User } from 'generated/prisma';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    return this.prisma.user.create({ data: createUserDto });
  }

  async findOneByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findOneById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async findOneByEmailWithPassword(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findOneWithVerificationCode(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        verificationCode: true,
        verificationCodeExpires: true,
        isEmailVerified: true,
      },
    });
  }

  async findAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        roles: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async update(id: string, updateData: Partial<User>) {
    return this.prisma.user.update({ where: { id }, data: updateData });
  }

  async deleteUser(id: string) {
    await this.findOneById(id);
    await this.prisma.user.delete({ where: { id } });
    return {
      id,
      message: 'Usuario eliminado exitosamente',
    };
  }

  // Helper method to delete unverified users whose verification codes have expired.
  async deleteUnverifiedExpiredUsers() {
    const result = await this.prisma.user.deleteMany({
      where: {
        isEmailVerified: false,
        verificationCodeExpires: { lt: new Date() },
      },
    });
    return result.count;
  }

  // Cron job that runs every hour to clean up unverified users whose verification codes have expired.
  @Cron(CronExpression.EVERY_HOUR)
  async cleanExpiredUnverifiedUsers() {
    const deletedCount = await this.deleteUnverifiedExpiredUsers();
    if (deletedCount > 0)
      this.logger.warn(`Deleted ${deletedCount} unverified users.`);
  }
}
