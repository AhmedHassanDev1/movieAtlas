import { ForbiddenException } from '@nestjs/common';
import { DiscoverController } from './discover.controller';

describe('discover sync authorization', () => {
  const sync = { syncMovieDiscoverLists: jest.fn().mockResolvedValue('ok'), syncMovieList: jest.fn() };
  const controller = new DiscoverController({} as never, sync as never);
  const original = process.env.ADMIN_API_KEY;

  afterEach(() => {
    process.env.ADMIN_API_KEY = original;
    jest.clearAllMocks();
  });

  it.each([
    ['no key configured', undefined, 'anything'],
    ['missing header', 'secret', undefined],
    ['wrong key', 'secret', 'guess!'],
  ])('refuses when %s', async (_name, configured, provided) => {
    if (configured === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = configured;
    await expect(controller.syncMovieLists(provided)).rejects.toThrow(ForbiddenException);
    expect(sync.syncMovieDiscoverLists).not.toHaveBeenCalled();
  });

  it('runs with the right key', async () => {
    process.env.ADMIN_API_KEY = 'secret';
    await expect(controller.syncMovieLists('secret')).resolves.toBe('ok');
  });
});
