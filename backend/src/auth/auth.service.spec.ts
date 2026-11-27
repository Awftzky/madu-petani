import bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  const storedAdmin = {
    id: 1,
    username: 'admin',
    passwordHash: '',
    role: 'OWNER',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };
  const userModel = {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
  };
  const transaction = { user: userModel };
  const prismaMock = {
    user: userModel,
    $transaction: vi.fn(
      async (
        operation: (tx: typeof transaction) => Promise<unknown>,
      ): Promise<unknown> => operation(transaction),
    ),
  } as unknown as PrismaService;
  const signAsyncMock = vi.fn().mockResolvedValue('signed-access-token');
  const jwtServiceMock = { signAsync: signAsyncMock } as unknown as JwtService;

  let authService: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();
    storedAdmin.passwordHash = await bcrypt.hash('correct-horse-23', 4);
    authService = new AuthService(prismaMock, jwtServiceMock);
  });

  it('hashes the initial admin password and closes registration', async () => {
    userModel.findFirst.mockResolvedValueOnce(null);
    userModel.create.mockResolvedValue(storedAdmin);

    await expect(
      authService.registerAdmin({
        username: ' Admin ',
        password: 'correct-horse-23',
      }),
    ).resolves.toMatchObject({ username: 'admin' });

    const createCall = userModel.create.mock.calls[0][0] as {
      data: { username: string; passwordHash: string; role: string };
    };
    expect(createCall.data.username).toBe('admin');
    expect(createCall.data.passwordHash).not.toBe('correct-horse-23');
    await expect(
      bcrypt.compare('correct-horse-23', createCall.data.passwordHash),
    ).resolves.toBe(true);
  });

  it('rejects registration after the initial admin exists', async () => {
    userModel.findFirst.mockResolvedValueOnce({ id: storedAdmin.id });

    await expect(
      authService.registerAdmin({
        username: 'another-admin',
        password: 'correct-horse-23',
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect(userModel.create).not.toHaveBeenCalled();
  });

  it('returns an access token for valid credentials', async () => {
    userModel.findUnique.mockResolvedValue(storedAdmin);

    await expect(
      authService.login({
        username: 'ADMIN',
        password: 'correct-horse-23',
      }),
    ).resolves.toMatchObject({
      accessToken: 'signed-access-token',
      admin: { username: 'admin', role: 'OWNER' },
    });
    expect(signAsyncMock).toHaveBeenCalledWith({
      sub: storedAdmin.id,
      username: storedAdmin.username,
      role: 'OWNER',
    });
  });
});
