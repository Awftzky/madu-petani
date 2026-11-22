import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { addProductImages } from "../data/products";
import { getProducts } from "../services/productsApi";
import type { Product } from "../types";

type ProductRequestStatus = "loading" | "success" | "error";

interface ProductsContextValue {
  products: Product[];
  requestStatus: ProductRequestStatus;
  loadProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [requestStatus, setRequestStatus] = useState<ProductRequestStatus>("loading");

  const loadProducts = useCallback(async () => {
    setRequestStatus("loading");

    try {
      const productData = await getProducts();
      setProducts(addProductImages(productData));
      setRequestStatus("success");
    } catch {
      setRequestStatus("error");
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const productData = await getProducts();
      setProducts(addProductImages(productData));
      setRequestStatus("success");
    } catch {
      setRequestStatus("error");
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    const refreshWhenStorageChanges = (event: StorageEvent) => {
      if (event.key === "madu-petani-products" || event.key === null) {
        void refreshProducts();
      }
    };

    window.addEventListener("products-updated", refreshProducts);
    window.addEventListener("storage", refreshWhenStorageChanges);
    return () => {
      window.removeEventListener("products-updated", refreshProducts);
      window.removeEventListener("storage", refreshWhenStorageChanges);
    };
  }, [loadProducts, refreshProducts]);

  return (
    <ProductsContext.Provider value={{ products, requestStatus, loadProducts }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts(): ProductsContextValue {
  const context = useContext(ProductsContext);
  if (!context) throw new Error("useProducts must be used inside ProductsProvider");
  return context;
}
