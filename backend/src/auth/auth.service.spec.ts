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
    findUnique: vi.fn(),
  };
  const prismaMock = { user: userModel } as unknown as PrismaService;
  const signAsyncMock = vi.fn().mockResolvedValue('signed-access-token');
  const jwtServiceMock = { signAsync: signAsyncMock } as unknown as JwtService;

  let authService: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();
    storedAdmin.passwordHash = await bcrypt.hash('correct-horse-23', 4);
    authService = new AuthService(prismaMock, jwtServiceMock);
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
