import {
  BadRequestException,
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createHash, randomUUID } from 'node:crypto';
import { open, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

const types = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const;
const mediaDirectory = () => resolve(process.env.MEDIA_DIRECTORY || 'uploads');

function imageExtension(content: Buffer) {
  if (content.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'jpg';
  if (
    content
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return 'png';
  if (
    content.toString('ascii', 0, 4) === 'RIFF' &&
    content.toString('ascii', 8, 12) === 'WEBP'
  )
    return 'webp';
  return null;
}

@Controller('media')
export class MediaController {
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 1024 * 1024, files: 1, fields: 0 },
    }),
  )
  async upload(@UploadedFile() file?: { buffer: Buffer }) {
    const extension = file && imageExtension(file.buffer);
    if (!file || !extension)
      throw new BadRequestException('Gunakan foto JPG, PNG, atau WebP.');

    const name = `${createHash('sha256').update(file.buffer).digest('hex')}.${extension}`;
    const directory = mediaDirectory();
    await mkdir(directory, { recursive: true });
    const temporary = resolve(directory, `.${randomUUID()}`);
    try {
      await writeFile(temporary, file.buffer, { flag: 'wx' });
      await rename(temporary, resolve(directory, name));
    } finally {
      await rm(temporary, { force: true });
    }
    return { path: `/media/${name}` };
  }

  @Get(':name')
  @Header('Cross-Origin-Resource-Policy', 'cross-origin')
  async view(@Param('name') name: string) {
    const extension = /^[a-f0-9]{64}\.(jpg|png|webp)$/.exec(name)?.[1] as
      keyof typeof types | undefined;
    if (!extension) throw new NotFoundException();
    const file = await open(resolve(mediaDirectory(), name), 'r').catch(
      (error: { code?: string }) => {
        if (error.code === 'ENOENT') throw new NotFoundException();
        throw error;
      },
    );
    return new StreamableFile(file.createReadStream(), {
      type: types[extension],
    });
  }
}
