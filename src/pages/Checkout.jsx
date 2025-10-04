import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrdersContext";

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clear } = useCart();
  const { createOrderFromCart } = useOrders();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [shipping, setShipping] = useState({
    firstName: user?.profile?.firstName || "",
    lastName: user?.profile?.lastName || "",
    phone: user?.profile?.phone || "",
    address: user?.profile?.address || "",
    city: user?.profile?.city || "",
  });
  const [payment, setPayment] = useState({ method: "gotovina" });

  useEffect(() => {
    if (!user) navigate("/login", { state: { from: { pathname: "/checkout" } } });
  }, [user, navigate]);

  useEffect(() => {
    if (!items.length) navigate("/cart");
  }, [items.length, navigate]);

  const next = () => setStep((s) => Math.min(3, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const confirmOrder = () => {
    const order = createOrderFromCart({ user, cartItems: items, shipping, payment });
    if (payment.method === "gotovina") {
        clear();
      navigate(`/order/${order.id}/success`, { state: {success: "Porudzbina uspesno kreirana (gotovina pri preuzimanju)."}});
    } else {
      navigate(`/pay/${order.id}`);
    }
  };

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <Stepper step={step} />

      {step === 1 && (
        <div className="bg-white rounded-xl p-4 shadow grid gap-4">
          <h2 className="text-lg font-semibold">Detalji pošiljke</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Text label="Ime" value={shipping.firstName} onChange={(v)=>setShipping(s=>({...s,firstName:v}))} />
            <Text label="Prezime" value={shipping.lastName} onChange={(v)=>setShipping(s=>({...s,lastName:v}))} />
            <Text label="Telefon" value={shipping.phone} onChange={(v)=>setShipping(s=>({...s,phone:v}))} />
            <Text label="Grad" value={shipping.city} onChange={(v)=>setShipping(s=>({...s,city:v}))} />
            <div className="sm:col-span-2">
              <Text label="Adresa" value={shipping.address} onChange={(v)=>setShipping(s=>({...s,address:v}))} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700" onClick={next}>
              Nastavi
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-xl p-4 shadow grid gap-4">
          <h2 className="text-lg font-semibold">Način plaćanja</h2>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2">
              <input type="radio" name="pay" checked={payment.method==="gotovina"} onChange={()=>setPayment({method:"gotovina"})} />
              <span>Gotovina pri preuzimanju</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="pay" checked={payment.method==="kartica"} onChange={()=>setPayment({method:"kartica"})} />
              <span>Kartica (online)</span>
            </label>
          </div>
          <div className="flex justify-between">
            <button className="px-4 py-2 rounded-lg border hover:bg-gray-100" onClick={prev}>
              Nazad
            </button>
            <button className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700" onClick={next}>
              Nastavi
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-xl p-4 shadow grid gap-4">
            <h2 className="text-lg font-semibold">Potvrda porudžbine</h2>

            <Section title="Kupac i adresa">
              <div>{shipping.firstName} {shipping.lastName}</div>
              <div>{shipping.address}, {shipping.city}</div>
              <div>{shipping.phone}</div>
            </Section>

            <Section title="Plaćanje">
              <div>{payment.method === "gotovina" ? "Gotovina pri preuzimanju" : "Kartica (online)"}</div>
            </Section>

            <Section title="Sadržaj porudžbine">
              <ul className="list-disc ml-5">
                {items.map(i => (
                  <li key={i.id}>{i.name} — {i.price} €</li>
                ))}
              </ul>
            </Section>
          </div>

          <div className="bg-white rounded-xl p-4 shadow h-fit">
            <h3 className="text-lg font-semibold mb-2">Ukupno</h3>
            <div className="flex justify-between">
              <span>Proizvodi</span><span>{total} €</span>
            </div>
            <div className="flex justify-between">
              <span>Dostava</span><span>50 €</span>
            </div>
            <div className="border-t mt-2 pt-2 flex justify-between font-semibold">
              <span>Za plaćanje</span><span>{total + 50} €</span>
            </div>

            <div className="mt-4 flex gap-2">
              <button className="px-4 py-2 rounded-lg border hover:bg-gray-100 w-full" onClick={prev}>
                Nazad
              </button>
              <button className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 w-full" onClick={confirmOrder}>
                Potvrdi porudžbinu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stepper({ step }) {
  const steps = ["Pošiljka", "Plaćanje", "Potvrda"];
  return (
    <div className="flex gap-3">
      {steps.map((s, idx) => {
        const n = idx + 1;
        const active = n <= step;
        return (
          <div key={s} className={`px-3 py-1 rounded-full text-sm border ${active ? "bg-sky-200 border-sky-300" : ""}`}>
            {n}. {s}
          </div>
        );
      })}
    </div>
  );
}
function Section({ title, children }) {
  return (
    <div>
      <div className="font-medium mb-1">{title}</div>
      <div className="text-gray-700">{children}</div>
    </div>
  );
}
function Text({ label, value, onChange }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input className="mt-1 w-full border rounded-lg px-3 py-2" value={value} onChange={(e)=>onChange(e.target.value)} />
    </div>
  );
}