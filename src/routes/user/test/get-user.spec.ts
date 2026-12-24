import { VerificationMethod } from 'src/entities/data-types-for-entities';
import { UserController } from '../user.controller';
import { UserService } from '../user.service';

describe('POST /user', () => {
  const cook = {
    id: '95e48f4b-e6cd-4b1d-adf6-0ba86a2a0167',
    username: 'cook',
    verificationMethod: VerificationMethod.LOCAL,
    verificationValue: 'cook-login-id',
  };
  const controller = new UserController({
    getUserById: async () => cook,
  } as unknown as UserService);
  const requestBy = (id: string) =>
    controller.getUser(
      {
        id: cook.id,
        userFields: ['username', 'verificationMethod', 'verificationValue'],
      },
      { user: { id } },
    );

  it('returns the sign-in method and ID to the account owner', async () => {
    expect(await requestBy(cook.id)).toMatchObject(cook);
  });

  it('hides them from other users', async () => {
    const user = await requestBy('e2d02496-58b6-499d-8ad1-479017b5b4f7');
    expect(user.username).toBe('cook');
    expect(user).not.toHaveProperty('verificationMethod');
    expect(user).not.toHaveProperty('verificationValue');
  });
});
