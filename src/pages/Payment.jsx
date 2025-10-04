import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useOrders } from "../context/OrdersContext";
import { useCart } from "../context/CartContext";

export default function Payment() {
  const { id } = useParams();
  const { byId, setPaymentStatus } = useOrders();
  const navigate = useNavigate();
  const order = byId(id);
  const {clear} = useCart();

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState(""); 
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!order) return <div className="text-gray-700">Nepostojeća porudžbina.</div>;

  const formatNumber = (v) =>
    v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();

  const onNumberChange = (e) => setNumber(formatNumber(e.target.value));

  const onExpiryChange = (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (v.length >= 3) v = `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    setExpiry(v);
  };

  const onCvcChange = (e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4));

  const luhn = (num) => {
    const s = num.replace(/\s+/g, "");
    if (!s) return false;
    let sum = 0, dbl = false;
    for (let i = s.length - 1; i >= 0; i--) {
      let d = parseInt(s[i], 10);
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return sum % 10 === 0;
  };

  const validate = () => {
    if (!name.trim()) return "Unesi ime i prezime sa kartice.";
    const digits = number.replace(/\s+/g, "");
    if (digits.length < 12 || !luhn(number)) return "Broj kartice nije ispravan.";
    if (!/^\d{2}\/\d{2}$/.test(expiry)) return "Datum isteka mora biti MM/YY.";
    const [mm, yy] = expiry.split("/").map((x) => parseInt(x, 10));
    if (mm < 1 || mm > 12) return "Mesec isteka je neispravan.";
    const now = new Date();
    const exp = new Date(2000 + yy, mm, 0);
    if (exp < new Date(now.getFullYear(), now.getMonth(), 1)) return "Kartica je istekla.";
    if (!/^\d{3,4}$/.test(cvc)) return "CVC je neispravan.";
    return "";
  };

  const payNow = async () => {
    setError("");
    const v = validate();
    if (v) { setError(v); return; }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setPaymentStatus(order.id, "Placena");
    clear();
    navigate(`/order/${order.id}/success`, {state: {success: "Placanje karticom uspesno. Porudzbina je kreirana."}});
  };

  const cancel = () => {
    setPaymentStatus(order.id, "Neuspešna");
    navigate(`/cart`);
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-xl p-6 shadow grid gap-4">
      <h1 className="text-2xl font-bold">Plaćanje karticom</h1>

      <div className="text-sm text-gray-700">
        Porudžbina: <span className="font-mono">{order.id}</span>
      </div>
      <div className="text-sm text-gray-700">
        Iznos za naplatu: <b>{order.totals.total} €</b>
      </div>

      {error && <div className="p-3 rounded bg-red-50 text-red-700">{error}</div>}

      <form className="grid gap-3" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="text-sm font-medium">Ime i prezime (sa kartice)</label>
          <input
            className="mt-1 w-full border rounded-lg px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ime Prezime"
            autoComplete="cc-name"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Broj kartice</label>
          <input
            className="mt-1 w-full border rounded-lg px-3 py-2 font-mono tracking-wider"
            value={number}
            onChange={onNumberChange}
            placeholder="1234 5678 9012 3456"
            inputMode="numeric"
            autoComplete="cc-number"
            maxLength={19 + 3}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Istek (MM/YY)</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2 font-mono"
              value={expiry}
              onChange={onExpiryChange}
              placeholder="MM/YY"
              inputMode="numeric"
              autoComplete="cc-exp"
            />
          </div>
          <div>
            <label className="text-sm font-medium">CVC</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2 font-mono"
              value={cvc}
              onChange={onCvcChange}
              placeholder="CVC"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
            />
          </div>
        </div>

        <div className="text-xs text-gray-500">
          Ovo je simulacija za prototip – podaci kartice se ne čuvaju.
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={payNow}
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {submitting ? "Obrada..." : "Plati sada"}
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={submitting}
            className="px-4 py-2 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
          >
            Otkaži
          </button>
        </div>
      </form>
    </div>
  );
}