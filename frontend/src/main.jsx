import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ProductsProvider, useProducts } from './context/ProductsContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import './index.css';

// CartProvider needs getProduct from ProductsContext, so wrap it inside
function AppWithCart() {
  const { getProduct } = useProducts();
  return (
    <CartProvider getProduct={getProduct}>
      <App />
    </CartProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProductsProvider>
        <AppWithCart />
      </ProductsProvider>
    </BrowserRouter>
  </React.StrictMode>
);
