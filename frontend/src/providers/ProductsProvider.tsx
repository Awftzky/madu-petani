import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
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

  const activeRequest = useRef<AbortController | null>(null);
  const loadProducts = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setRequestStatus("loading");
    try {
      const data = await getProducts(request.signal);
      if (request.signal.aborted) return;
      setProducts(addProductImages(data));
      setRequestStatus("success");
    } catch {
      if (!request.signal.aborted) setRequestStatus("error");
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    return () => activeRequest.current?.abort();
  }, [loadProducts]);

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
