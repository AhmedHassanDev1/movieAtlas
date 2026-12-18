import { UserService } from '../user.service';

describe('public profile privacy', () => {
  const findUnique = jest.fn().mockResolvedValue({ id: '1', user_name: 'a' });
  const service = new UserService({ user: { findUnique } } as never, {} as never);

  it.each([
    [false, undefined],
    [true, true],
  ])('selects the email only for the account owner (owner: %s)', async (expected, flag) => {
    await service.getUseById('1', flag);
    expect(findUnique.mock.lastCall[0].select.email).toBe(expected);
  });
});

describe('profile update response', () => {
  it('never returns the password hash', async () => {
    const update = jest.fn().mockResolvedValue({ id: '1', user_name: 'a', password: '$2b$10$hash', email: 'a@b.c' });
    const service = new UserService({ user: { update } } as never, {} as never);
    const result = await service.editProfile({ userId: '1', user_name: 'a' });
    expect(result).not.toHaveProperty('password');
    expect(JSON.stringify(result)).not.toContain('$2b$');
  });
});
