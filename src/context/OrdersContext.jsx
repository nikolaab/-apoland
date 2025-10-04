import { createContext, useContext, useEffect, useMemo, useState } from "react";

const OrdersContext = createContext(null);
const ORDERS_KEY = "sapoland_orders";

function load() {
  const raw = localStorage.getItem(ORDERS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function save(list) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setOrders(load());
  }, []);

  const byId = (id) => orders.find((o) => o.id === id);

  const createOrderFromCart = ({ user, cartItems, shipping, payment }) => {
    const id = crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
    const delivery = 50; // dost
    const itemsTotal = cartItems.reduce((s, it) => s + (it.price || 0), 0);
    const total = itemsTotal + delivery;

    const statusMain = "Kreirana";
    const paymentStatus = payment.method === "gotovina" ? "Gotovina" : "Placanje u toku";

    const order = {
      id,
      userId: user.id,
      customer: {
        firstName: shipping.firstName,
        lastName: shipping.lastName,
        phone: shipping.phone || "",
        address: shipping.address,
        city: shipping.city,
        email: user.email,
      },
      payment: { method: payment.method, status: paymentStatus },
      status: statusMain,                  // za admin panel: "Kreirana" → "U obradi" → "Poslata" → "Vraćena"
      items: cartItems.map((i) => ({
        petId: i.petId,
        name: i.name,
        type: i.type,
        breed: i.breed,
        price: i.price,
      })),
      totals: { itemsTotal, delivery, total },
      createdAt: new Date().toISOString(),
      history: [{ at: Date.now(), what: `Porudžbina kreirana (${paymentStatus})` }],
    };

    const next = [order, ...orders];
    setOrders(next);
    save(next);
    return order;
  };

  const updateOrder = (id, patch) => {
    const next = orders.map((o) => (o.id === id ? { ...o, ...patch } : o));
    setOrders(next);
    save(next);
  };

  const setPaymentStatus = (id, status) => {
    const ord = orders.find((o) => o.id === id);
    if (!ord) return;
    const next = orders.map((o) =>
      o.id === id ? { ...o, payment: { ...o.payment, status }, history: [...o.history, { at: Date.now(), what: `Plaćanje: ${status}` }] } : o
    );
    setOrders(next);
    save(next);
  };

  const setStatus = (id, status) => {
    const next = orders.map((o) =>
      o.id === id ? { ...o, status, history: [...o.history, { at: Date.now(), what: `Status: ${status}` }] } : o
    );
    setOrders(next);
    save(next);
  };

  const cancelByUser = (id) => setStatus(id, "Otkazano");

  const myOrders = (userId) => orders.filter((o) => o.userId === userId);

  return (
    <OrdersContext.Provider
      value={{ orders, myOrders, byId, createOrderFromCart, setPaymentStatus, setStatus, updateOrder, cancelByUser }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export const useOrders = () => useContext(OrdersContext);