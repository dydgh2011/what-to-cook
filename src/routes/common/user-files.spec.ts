import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { BoardController } from '../board/board.controller';
import { BoardService } from '../board/board.service';
import { NotificationController } from '../notification/notification.controller';
import { NotificationService } from '../notification/notification.service';
import { UserController } from '../user/user.controller';
import { UserService } from '../user/user.service';

describe.each(['/board/thumbnail', '/notification/get-notification-image'])(
  'GET %s',
  (path) => {
    let app: INestApplication;

    beforeAll(async () => {
      const module = await Test.createTestingModule({
        controllers: [BoardController, NotificationController],
        providers: [
          { provide: BoardService, useValue: {} },
          { provide: NotificationService, useValue: {} },
        ],
      }).compile();
      app = module.createNestApplication();
      await app.listen(0, '127.0.0.1');
    });

    afterAll(() => app.close());

    const get = (query: object) =>
      request(app.getHttpServer()).get(path).query(query);

    it('returns an uploaded picture', async () => {
      const { body } = await get({ filename: 'default-user-profile.png' })
        .expect(200)
        .expect('content-type', 'image/png');
      expect(body.subarray(1, 4).toString()).toBe('PNG');
    });

    it.each([
      '../package.json',
      '..\\package.json',
      'default-user-profile.png/../../package.json',
      '%2e%2e/package.json',
      '../user_files/../package.json',
    ])('does not read %s', async (filename) => {
      const { text } = await get({ filename }).expect(404);
      expect(text).toBe('{"statusCode":404,"message":"File not found"}');
    });

    it.each([
      ['a missing file', { filename: 'missing.png' }],
      ['a folder', { filename: '.' }],
      ['no name', {}],
      ['a repeated name', { filename: ['a.png', 'b.png'] }],
    ])('answers 404 for %s and keeps running', async (_, query) => {
      await get(query).expect(404);
      await get({ filename: 'default-user-profile.png' }).expect(200);
    });
  },
);

it('answers 404 when a profile or cover picture is gone', async () => {
  const module = await Test.createTestingModule({
    controllers: [UserController],
    providers: [
      {
        provide: UserService,
        useValue: {
          getProfilePicture: async (id: string) => id,
          getCoverPicture: async (id: string) => id,
        },
      },
    ],
  }).compile();
  const app = module.createNestApplication();
  await app.listen(0, '127.0.0.1');
  try {
    for (const path of [
      '/user/get-profile-picture',
      '/user/get-cover-picture',
    ]) {
      const get = (id: string) =>
        request(app.getHttpServer()).get(path).query({ id });
      await get('missing.png').expect(404);
      await get('default-user-profile.png')
        .expect(200)
        .expect('content-type', 'image/png');
    }
  } finally {
    await app.close();
  }
});
