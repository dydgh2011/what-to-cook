import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import * as request from 'supertest';
import { VerificationMethod } from 'src/entities/data-types-for-entities';
import { FriendRequestEntity } from 'src/entities/friends-request.entity';
import { UserEntity } from 'src/entities/user.entity';
import { MailService } from 'src/mail/mail.service';
import { UserService } from 'src/routes/user/user.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JWTAuthGuard } from './jwt-auth.guard';
import { LocalStrategy } from './local.strategy';

const OLD_PASSWORD = 'OldPass1!';
const NEW_PASSWORD = 'NewPass1!';
const MINUTE = 60 * 1000;

describe('password reset while signed out', () => {
  let app: INestApplication;
  let oldPasswordHash: string;
  let user: Partial<UserEntity>;
  const sendPasswordResetMail = jest.fn();

  // One user table row. Like the real columns, unselected fields stay hidden.
  const matches = (where: object) =>
    Object.entries(where).every(([field, value]) => user[field] === value);
  const userRepository = {
    findOne: async ({ where, select }) =>
      matches(where)
        ? Object.fromEntries(select.map((field) => [field, user[field]]))
        : null,
    save: async (changes: object) => Object.assign(user, changes),
    update: async (where: object, changes: object) => {
      if (!matches(where)) return { affected: 0 };
      Object.assign(user, changes);
      return { affected: 1 };
    },
  };

  beforeAll(async () => {
    process.env.SALT_ROUNDS = '4';
    oldPasswordHash = await hash(OLD_PASSWORD, 4);

    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'test-only' })],
      controllers: [AuthController],
      providers: [
        AuthService,
        UserService,
        LocalStrategy,
        ConfigService,
        { provide: MailService, useValue: { sendPasswordResetMail } },
        { provide: getRepositoryToken(UserEntity), useValue: userRepository },
        { provide: getRepositoryToken(FriendRequestEntity), useValue: {} },
        { provide: APP_GUARD, useClass: JWTAuthGuard },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.listen(0, '127.0.0.1');
  });

  beforeEach(() => {
    user = {
      id: '95e48f4b-e6cd-4b1d-adf6-0ba86a2a0167',
      username: 'cook',
      verificationMethod: VerificationMethod.LOCAL,
      verificationValue: 'cook',
      password: oldPasswordHash,
      accessTokenVersion: 0,
      refreshTokenVersion: 0,
      emailConfirmed: true,
      passwordResetToken: null,
    };
  });

  afterEach(() => jest.restoreAllMocks());
  afterAll(() => app.close());

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(path).send(body);
  const reset = (token: unknown, newPassword = NEW_PASSWORD, userId = 'cook') =>
    post('/auth/reset-password', { userId, newPassword, token });
  const signIn = (password: string) =>
    post('/auth/signin', { localId: 'cook', password });

  async function requestToken(): Promise<string> {
    await post('/auth/send-reset-password-email', { userId: 'cook' }).expect(
      201,
    );
    return sendPasswordResetMail.mock.lastCall[1];
  }

  it('changes the password with the emailed token', async () => {
    await reset(await requestToken()).expect(201);
    await signIn(OLD_PASSWORD).expect(401);
    await signIn(NEW_PASSWORD).expect(201);
  });

  it('rejects a wrong token or a token for another user', async () => {
    const token = await requestToken();
    await reset('wrong').expect(400);
    await reset(token, NEW_PASSWORD, 'someoneElse').expect(400);
    await signIn(OLD_PASSWORD).expect(201);
  });

  it('rejects a used token', async () => {
    const token = await requestToken();
    await reset(token).expect(201);
    // The cleared column must not become a token itself.
    for (const spent of [token, 'null', 'undefined', '', null, undefined]) {
      await reset(spent, 'Another1!').expect(400);
    }
    await signIn(NEW_PASSWORD).expect(201);
  });

  it('accepts a token once when two requests arrive together', async () => {
    const token = await requestToken();
    const responses = await Promise.all([
      reset(token, 'First123!'),
      reset(token, 'Second12!'),
    ]);
    expect(responses.map(({ status }) => status).sort()).toEqual([201, 400]);
  });

  it('accepts a token for 30 minutes', async () => {
    const issuedAt = Date.now();
    const now = jest.spyOn(Date, 'now').mockReturnValue(issuedAt);
    const token = await requestToken();

    now.mockReturnValue(issuedAt + 30 * MINUTE);
    await reset(token).expect(400);
    await signIn(OLD_PASSWORD).expect(201);

    now.mockReturnValue(issuedAt + 29 * MINUTE);
    await reset(token).expect(201);
  });

  it('rejects a token issued before tokens had an expiry', async () => {
    user.passwordResetToken = 'issuedEarlier';
    await reset('issuedEarlier').expect(400);
    await signIn(OLD_PASSWORD).expect(201);
  });
});
