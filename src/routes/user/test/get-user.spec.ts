import { VerificationMethod } from 'src/entities/data-types-for-entities';
import { UserController } from '../user.controller';
import { UserService } from '../user.service';

describe('POST /user', () => {
  const publicFields = {
    id: '95e48f4b-e6cd-4b1d-adf6-0ba86a2a0167',
    username: 'cook',
    tastes: 'Sweet, Spicy',
    profilePicture: 'cook.png',
    coverPicture: 'kitchen.png',
  };
  const privateFields = {
    email: 'cook@example.com',
    verificationMethod: VerificationMethod.LOCAL,
    verificationValue: 'cook-login-id',
    posts: [{ id: 'post' }],
    comments: [{ id: 'comment' }],
    likedPosts: [{ id: 'liked-post' }],
    friends: [{ id: 'friend' }],
    sentFriendRequests: [{ id: 'sent-request' }],
    receivedFriendRequests: [{ id: 'received-request' }],
    notifications: [{ id: 'notification' }],
  };
  const controller = new UserController({
    getUserById: async () => ({ ...publicFields, ...privateFields }),
  } as unknown as UserService);
  const requestBy = (id: string) =>
    controller.getUser({ id: publicFields.id }, { user: { id } });
  const otherUser = 'e2d02496-58b6-499d-8ad1-479017b5b4f7';

  it('returns every field and relation to the account owner', async () => {
    expect(await requestBy(publicFields.id)).toStrictEqual({
      ...publicFields,
      ...privateFields,
    });
  });

  it('returns only the public profile to other users', async () => {
    expect(await requestBy(otherUser)).toStrictEqual(publicFields);
  });

  it.each(Object.keys(privateFields))(
    'hides %s from other users',
    async (field) => {
      expect(await requestBy(otherUser)).not.toHaveProperty(field);
    },
  );
});
