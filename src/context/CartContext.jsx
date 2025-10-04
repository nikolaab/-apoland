
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

function storageKey(userId) {
  return `sapoland_cart_${userId}`;
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    const raw = localStorage.getItem(storageKey(user.id));
    setItems(raw ? JSON.parse(raw) : []);
  }, [user]);

  const persist = (list) => {
    if (!user) return;
    localStorage.setItem(storageKey(user.id), JSON.stringify(list));
  };

  const add = (pet) => {
    if (!user) return;
    const order = {
      id: crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
      petId: pet.id,
      name: pet.name,
      type: pet.type,
      breed: pet.breed,
      ageMonths: pet.ageMonths,
      size: pet.size,
      origin: pet.origin,
      price: pet.price,
      status: "u toku",
      note: "",
      createdAt: new Date().toISOString(),
      rating: null,
    };
    const next = [order, ...items];
    setItems(next);
    persist(next);
    return order.id;
  };

  const remove = (orderId) => {
    const next = items.filter((i) => i.id !== orderId);
    setItems(next);
    persist(next);
  };

  const updateStatus = (orderId, status) => {
    const next = items.map((i) => (i.id === orderId ? { ...i, status } : i));
    setItems(next);
    persist(next);
  };

  const updateOrder = (orderId, patch) => {
    const next = items.map((i) => (i.id === orderId ? { ...i, ...patch } : i));
    setItems(next);
    persist(next);
  };

  const setRating = (orderId, rating) => {
    const next = items.map((i) => (i.id === orderId ? { ...i, rating } : i));
    setItems(next);
    persist(next);
  };

  const clear = () => {
    if (!user) return;
    setItems([]);
    localStorage.setItem(storageKey(user.id), JSON.stringify([]));
  };

  const total = useMemo(
    () => items.reduce((s, i) => s + (i.price || 0), 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, add, remove, updateStatus, updateOrder, setRating, total, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);