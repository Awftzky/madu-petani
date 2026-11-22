import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { Product } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const name = createProductDto.name.trim();
    await this.ensureNameIsAvailable(name);

    try {
      return await this.prisma.product.create({
        data: {
          name,
          category: createProductDto.category?.trim() || null,
          sizeMl: createProductDto.sizeMl ?? null,
          priceRupiah: createProductDto.priceRupiah ?? null,
          imagePath: createProductDto.imagePath?.trim() || null,
        },
      });
    } catch (error: unknown) {
      if (this.hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException(`A product named "${name}" already exists`);
      }
      throw error;
    }
  }

  findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({ orderBy: { id: 'asc' } });
  }

  findOne(id: number): Promise<Product> {
    return this.getProduct(id);
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.getProduct(id);
    const nextName = updateProductDto.name?.trim() ?? product.name;
    await this.ensureNameIsAvailable(nextName, id);

    const data: Prisma.ProductUpdateInput = {};
    if (updateProductDto.name !== undefined) data.name = nextName;
    if (updateProductDto.category !== undefined) {
      data.category = updateProductDto.category?.trim() || null;
    }
    if (updateProductDto.sizeMl !== undefined) {
      data.sizeMl = updateProductDto.sizeMl;
    }
    if (updateProductDto.priceRupiah !== undefined) {
      data.priceRupiah = updateProductDto.priceRupiah;
    }
    if (updateProductDto.imagePath !== undefined) {
      data.imagePath = updateProductDto.imagePath?.trim() || null;
    }

    try {
      return await this.prisma.product.update({ where: { id }, data });
    } catch (error: unknown) {
      if (this.hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException(
          `A product named "${nextName}" already exists`,
        );
      }
      if (this.hasPrismaErrorCode(error, 'P2025')) {
        throw new NotFoundException(`Product with id ${id} was not found`);
      }
      throw error;
    }
  }

  async remove(id: number): Promise<Product> {
    try {
      return await this.prisma.product.delete({ where: { id } });
    } catch (error: unknown) {
      if (this.hasPrismaErrorCode(error, 'P2025')) {
        throw new NotFoundException(`Product with id ${id} was not found`);
      }
      throw error;
    }
  }

  private async getProduct(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} was not found`);
    }
    return product;
  }

  private async ensureNameIsAvailable(
    name: string,
    excludedId?: number,
  ): Promise<void> {
    const duplicate = await this.prisma.product.findFirst({
      where: {
        name: { equals: name.trim(), mode: 'insensitive' },
        ...(excludedId === undefined ? {} : { id: { not: excludedId } }),
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(`A product named "${name}" already exists`);
    }
  }

  private hasPrismaErrorCode(error: unknown, code: string): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === code
    );
  }
}
