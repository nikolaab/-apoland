import { useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const { user } = useAuth();
  const { items, remove, total } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice;

  useEffect(() => {
    if (!user) navigate("/login", { state: { from: { pathname: "/cart" } } });
  }, [user, navigate]);

  if (!user) return null;

  if (!items.length) {
    return (
      <div className="grid gap-4">
        <h1 className="text-2xl font-bold">Korpa</h1>
        {notice && (
          <div className="p-3 rounded-lg bg-green-50 text-green-700">{notice}</div>
        )}
        <div className="bg-white rounded-xl p-6 shadow text-gray-700">
          Korpa je prazna.
          <div className="mt-3">
            <Link
              to="/search"
              className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 inline-block"
            >
              Nazad na pretragu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Korpa</h1>

      {notice && (
        <div className="p-3 rounded-lg bg-green-50 text-green-700">{notice}</div>
      )}

      <div className="bg-white rounded-xl p-4 shadow">
        <ul className="divide-y">
          {items.map((i) => (
            <li
              key={i.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div>
                <div className="font-semibold">{i.name}</div>
                <div className="text-sm text-gray-600">
                  {i.type} • {i.breed}
                </div>
                <div className="text-sm text-gray-600">Cena: {i.price} €</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => remove(i.id)}
                  className="px-3 py-2 rounded-lg border hover:bg-gray-100"
                >
                  Ukloni
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="pt-4 flex items-center justify-between">
          <div className="font-semibold">Ukupno: {total} €</div>
          <button
            onClick={() => navigate("/checkout")}
            className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
          >
            Idi na checkout
          </button>
        </div>
      </div>
    </div>
  );
}