import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { Product } from './entities/product.entity.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    new Product(
      1,
      'Apis Dorsata Nektar Kelapa',
      'Madu Hutan',
      250,
      95000,
      null,
    ),
    new Product(
      2,
      'Apis Mellifera Nektar Kaliandra',
      'Madu Ternak',
      250,
      90000,
      null,
    ),
    new Product(
      3,
      'Apis Mellifera Nektar Karet',
      'Madu Ternak',
      250,
      80000,
      null,
    ),
    new Product(
      4,
      'Apis Mellifera Nektar Akasia',
      'Madu Ternak',
      250,
      70000,
      null,
    ),
    new Product(
      5,
      'Dorsata-Kolaka',
      null,
      null,
      null,
      'assets/images/products/dorsata-kolaka.jpg',
    ),
  ];

  private nextId = this.products.length + 1;

  create(createProductDto: CreateProductDto) {
    const name = createProductDto.name.trim();
    this.ensureNameIsAvailable(name);

    const product = new Product(
      this.nextId++,
      name,
      createProductDto.category?.trim() || null,
      createProductDto.sizeMl ?? null,
      createProductDto.priceRupiah ?? null,
      createProductDto.imagePath?.trim() || null,
    );

    this.products.push(product);
    return product;
  }

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    return this.getProduct(id);
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    const product = this.getProduct(id);
    const nextName = updateProductDto.name?.trim() ?? product.name;
    this.ensureNameIsAvailable(nextName, id);

    if (updateProductDto.name !== undefined) {
      product.name = nextName;
    }
    if (updateProductDto.category !== undefined) {
      product.category = updateProductDto.category?.trim() || null;
    }
    if (updateProductDto.sizeMl !== undefined) {
      product.sizeMl = updateProductDto.sizeMl;
    }
    if (updateProductDto.priceRupiah !== undefined) {
      product.priceRupiah = updateProductDto.priceRupiah;
    }
    if (updateProductDto.imagePath !== undefined) {
      product.imagePath = updateProductDto.imagePath?.trim() || null;
    }

    return product;
  }

  remove(id: number) {
    const productIndex = this.products.findIndex(
      (product) => product.id === id,
    );
    if (productIndex === -1) {
      throw new NotFoundException(`Product with id ${id} was not found`);
    }

    return this.products.splice(productIndex, 1)[0];
  }

  private getProduct(id: number) {
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      throw new NotFoundException(`Product with id ${id} was not found`);
    }

    return product;
  }

  private ensureNameIsAvailable(name: string, excludedId?: number) {
    const normalizedName = name.trim().toLowerCase();
    const duplicate = this.products.some(
      (product) =>
        product.id !== excludedId &&
        product.name.trim().toLowerCase() === normalizedName,
    );

    if (duplicate) {
      throw new ConflictException(`A product named "${name}" already exists`);
    }
  }
}
