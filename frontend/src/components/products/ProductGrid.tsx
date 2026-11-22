import ProductCard from "./ProductCard";
import type { Product } from "../../types";

interface ProductGridProps {
  products?: Product[];
}

const ProductGrid = ({ products = [] }: ProductGridProps) => (
  <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
    {products.map((product) => (
      <ProductCard key={product.id} product={product} />
    ))}
  </div>
);

export default ProductGrid;
