import { Request } from 'express';
import { Injectable } from '@nestjs/common';
import { UAParser } from 'ua-parser-js';
import { User } from '@/src/common/interfaces/user.interface';
import { PrismaService } from '@/src/prisma/prisma.service';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(user: User, request: Request) {
    const userAgent = request.headers['user-agent'] || 'Unknown';
    const ip = request.ip || '0.0.0.0';
    const parser = new UAParser(userAgent);
    const { browser, os } = parser.getResult();
    return this.prisma.sessions.create({
      data: {
        userId: user.id,
        browser: browser.name || 'Desconocido',
        os: `${os.name || 'Desconocido'} ${os.version || ''}`.trim(),
        ip,
        isActive: true,
        lastActivity: new Date(),
      },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.sessions.findMany({
      where: { userId, isActive: true },
      orderBy: { lastActivity: 'desc' },
    });
  }

  async terminateSessionById(id: string, userId: string) {
    return await this.prisma.sessions.deleteMany({ where: { id, userId } });
  }

  // Method to update the last activity timestamp of a session
  async updateBrowserActivity(
    userId: string,
    browser: string,
    os: string,
    ip: string,
  ) {
    return await this.prisma.sessions.updateMany({
      where: { userId, browser, os, ip },
      data: { lastActivity: new Date() },
    });
  }
}
