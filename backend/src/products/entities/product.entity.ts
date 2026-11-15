export class Product {
  constructor(
    public readonly id: number,
    public name: string,
    public category: string | null,
    public sizeMl: number | null,
    public priceRupiah: number | null,
    public imagePath: string | null,
  ) {}
}
