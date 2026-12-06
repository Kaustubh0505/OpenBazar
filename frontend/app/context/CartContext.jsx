"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const CartContext = createContext(undefined);

function currentToken() {
  return localStorage.getItem("token");
}

async function requestCart(path, token, method, body) {
  const response = await fetch(process.env.NEXT_PUBLIC_BACKENDURL + "/api/cart" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Cart request failed");

  const { cart } = await response.json();
  const populated = path === "" || path === "/sync" || path === "/update";
  return cart.items.map(({ product, name, price, image, quantity }) => ({
    _id: product?._id ?? product,
    name,
    price,
    image: product?.image_url ?? image,
    hasProductPage: populated ? Boolean(product?._id) : undefined,
    quantity,
  }));
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const pending = useRef(Promise.resolve());

  // Apply complete server snapshots in the order operations were requested.
  const saveCart = useCallback((path, token, method, body, addedProduct) => {
    const operation = pending.current.then(async () => {
      if (currentToken() !== token) throw new Error("The cart session changed");
      const items = await requestCart(path, token, method, body);
      if (currentToken() !== token) throw new Error("The cart session changed");
      setCart((previous) => {
        const knownPages = new Map(previous.map((item) => [item._id, item.hasProductPage]));
        if (addedProduct) knownPages.set(addedProduct._id, "stock" in addedProduct);
        return items.map((item) => ({
          ...item,
          hasProductPage: item.hasProductPage ?? knownPages.get(item._id),
        }));
      });
    });

    pending.current = operation.catch(() => {});
    return operation;
  }, []);

  const fetchCartFromDB = useCallback(async () => {
    const token = currentToken();
    if (!token) return;

    setLoading(true);
    try {
      await saveCart("", token, "GET");
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setLoading(false);
    }
  }, [saveCart]);

  useEffect(() => {
    fetchCartFromDB();
  }, [fetchCartFromDB]);

  async function syncCartWithDB(localCart) {
    const token = currentToken();
    if (!token || !localCart.length) return;

    try {
      await saveCart("/sync", token, "POST", { items: localCart });
    } catch (error) {
      console.error("Error syncing cart:", error);
    }
  }

  async function addToCart(product, quantity = 1) {
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Invalid cart quantity");

    const token = currentToken();
    if (token) {
      await saveCart("/add", token, "POST", { productId: product._id, quantity }, product);
      return;
    }

    setCart((items) => items.some((item) => item._id === product._id)
      ? items.map((item) => item._id === product._id ? { ...item, quantity: item.quantity + quantity } : item)
      : [...items, { ...product, image: product.image_url ?? product.image, hasProductPage: "stock" in product, quantity }]);
  }

  async function removeFromCart(productId) {
    const token = currentToken();
    if (token) {
      await saveCart("/remove/" + encodeURIComponent(productId), token, "DELETE");
    } else {
      setCart((items) => items.filter((item) => item._id !== productId));
    }
  }

  async function updateQuantity(productId, quantity) {
    if (quantity <= 0) return removeFromCart(productId);

    const token = currentToken();
    if (token) {
      await saveCart("/update", token, "PUT", { productId, quantity });
    } else {
      setCart((items) => items.map((item) => item._id === productId ? { ...item, quantity } : item));
    }
  }

  function resetCart() {
    setCart([]);
  }

  async function clearCart() {
    resetCart();
    const token = currentToken();
    if (!token) return;

    try {
      await saveCart("/clear", token, "DELETE");
    } catch (error) {
      console.error("Error clearing cart:", error);
      await fetchCartFromDB();
    }
  }

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      resetCart,
      getTotalItems: () => cart.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
      syncCartWithDB,
      fetchCartFromDB,
      loading,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
