import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthEntity } from './entities/auth.entity';
import { MailService } from '../mail/mail.service';
import { LoginDTO } from './DTO/login.dto';
import { RegisterDTO } from './DTO/register.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async login(body: LoginDTO): Promise<AuthEntity> {
    const user = await this.prisma.user.findUnique({
      where: { email: body.email },
    });
    const isPasswordValid = !user
      ? false
      : await bcrypt.compare(body.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Incorrect email and/or password !');
    }
    return {
      accessToken: this.jwtService.sign({ userId: user.id }),
    };
  }

  async register(body: RegisterDTO): Promise<AuthEntity> {
    const { pseudo, email, password } = body;
    const hash = await bcrypt.hash(
      password,
      parseInt(process.env.ROUNDS_OF_HASHING),
    );
    const existingUser = await this.prisma.user.findFirst({
      where: { email },
    });
    if (existingUser) {
      throw new BadRequestException('email ou mot de passe invalide');
    }
    const user = await this.prisma.user.create({
      data: { pseudo, email, password: hash, isActive: false },
    });
    await this.notify(user.id, () =>
      this.mailService.sendRegistrationRequest(pseudo, email),
    );
    return {
      accessToken: this.jwtService.sign({ userId: user.id }),
    };
  }

  async validate(ids: number[]): Promise<void> {
    for (const id of ids) {
      const user = await this.prisma.user.findFirstOrThrow({ where: { id } });
      await this.prisma.user.update({
        data: { isActive: true },
        where: { id },
      });
      await this.notify(id, () =>
        this.mailService.sendAccountValidation(user.pseudo, user.email),
      );
    }
  }

  async reject(ids: number[]): Promise<void> {
    for (const id of ids) {
      const user = await this.prisma.user.findFirstOrThrow({ where: { id } });
      await this.notify(id, () =>
        this.mailService.sendAccountRejection(user.pseudo, user.email),
      );
      await this.prisma.user.delete({ where: { id } });
    }
  }

  // Une panne de messagerie ne doit pas bloquer la gestion des comptes
  private async notify(
    userId: number,
    send: () => Promise<void>,
  ): Promise<void> {
    try {
      await send();
    } catch (error) {
      this.logger.error(
        `Email non envoyé pour le compte ${userId} : ${error?.code ?? ''} ${error?.message ?? error}`,
      );
    }
  }
}
