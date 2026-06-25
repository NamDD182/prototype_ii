import { createContext, useContext, useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/products`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(
            data.map((p) => {
              // Compute soldOutSizes from stock map
              const stock = p.stock || {};
              const soldOutSizes = Object.entries(stock)
                .filter(([, qty]) => qty <= 0)
                .map(([size]) => size);
              const soldOut = Object.values(stock).every((qty) => qty <= 0);

              return {
                id: p.slug,
                name: p.name,
                price: p.price,
                category: p.category,
                desc: p.desc || '',
                details: p.details || [],
                stock,
                soldOut,
                soldOutSizes,
                sizeChart: p.sizeChart || null,
                scheduledAt: p.scheduledAt,
                isPublished: p.isPublished,
              };
            })
          );
        }
      })
      .catch(() => {}) // keep static fallback if backend offline
      .finally(() => setLoading(false));
  }, []);

  function getProduct(id) {
    return products.find((p) => p.id === id) || products[0];
  }

  return (
    <ProductsContext.Provider value={{ products, loading, getProduct }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductsContext);
}
