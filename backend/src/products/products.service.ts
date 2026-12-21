import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma, Product } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto, db: Prisma.TransactionClient = this.prisma): Promise<Product> {
    const name = createProductDto.name.trim();
    await this.ensureNameIsAvailable(db, name);

    try {
      return await db.product.create({
        data: this.productData(createProductDto, name),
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
    db: Prisma.TransactionClient = this.prisma,
  ): Promise<Product> {
    const product = await this.getProduct(id, db);
    const nextName = updateProductDto.name?.trim() ?? product.name;
    await this.ensureNameIsAvailable(db, nextName, id);

    const data = {
      ...this.productData(updateProductDto, nextName),
      name: updateProductDto.name === undefined ? undefined : nextName,
    };

    try {
      return await db.product.update({ where: { id }, data });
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

  private productData(
    input: CreateProductDto | UpdateProductDto,
    name: string,
  ) {
    return {
      name,
      category:
        input.category === undefined
          ? undefined
          : input.category?.trim() || null,
      sizeMl: input.sizeMl,
      priceRupiah: input.priceRupiah,
      imagePath:
        input.imagePath === undefined
          ? undefined
          : input.imagePath?.trim() || null,
      slug: input.slug,
      nectarType: input.nectarType,
      origin: input.origin,
      description: input.description,
      imageAlt: input.imageAlt,
      isFeatured: input.isFeatured ?? undefined,
      flavorProfile: input.flavorProfile,
      benefitsAndUsage: input.benefitsAndUsage,
      harvestStory: input.harvestStory,
      storageInstructions: input.storageInstructions,
    };
  }

  private async getProduct(id: number, db: Prisma.TransactionClient = this.prisma): Promise<Product> {
    const product = await db.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} was not found`);
    }
    return product;
  }

  private async ensureNameIsAvailable(
    db: Prisma.TransactionClient,
    name: string,
    excludedId?: number,
  ): Promise<void> {
    const duplicate = await db.product.findFirst({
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
