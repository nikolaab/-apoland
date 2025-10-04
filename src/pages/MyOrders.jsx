import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useOrders } from "../context/OrdersContext";
import { addLocalReview, userHasReviewed } from "../utils/reviews";

export default function MyOrders() {
  const { user } = useAuth();
  const { myOrders, cancelByUser } = useOrders();
  const [forms, setForms] = useState({}); 

  const list = useMemo(() => (user ? myOrders(user.id) : []), [user, myOrders]);
  if (!user) return <div className="text-gray-700">Morate biti prijavljeni.</div>;

  const onSaveReview = (order, item) => {
    const f = forms[item.petId] || {};
    const rating = Number(f.rating);
    const comment = (f.comment || "").trim();
    if (!rating || rating < 1 || rating > 5) return;

    addLocalReview(item.petId, {
      userId: user.id,
      userName: user.name || user.email,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    });

    setForms((x) => ({ ...x, [item.petId]: { rating: "", comment: "" } }));
  };

  if (!list.length) {
    return (
      <div className="grid gap-3">
        <h1 className="text-2xl font-bold">Moje porudžbine</h1>
        <div className="bg-white rounded-xl p-6 shadow text-gray-700">
          Nemate porudžbina.
          <div className="mt-3">
            <Link to="/search" className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 inline-block">
              Počnite kupovinu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <h1 className="text-2xl font-bold">Moje porudžbine</h1>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <Th>ID</Th>
              <Th>Datum</Th>
              <Th>Status</Th>
              <Th>Plaćanje</Th>
              <Th>Iznos</Th>
              <Th>Akcije</Th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => {
              const canCancel = o.status === "Kreirana" || o.status === "U obradi";
              const isDelivered = o.status === "Isporucena";

              return (
                <tr key={o.id} className="border-t">
                  <Td className="font-mono align-top">{o.id.slice(0, 8)}</Td>
                  <Td className="align-top">{new Date(o.createdAt).toLocaleString()}</Td>
                  <Td className="align-top">{o.status}</Td>
                  <Td className="align-top">
                    {o.payment.method === "gotovina" ? "Gotovina" : `Kartica / ${o.payment.status}`}
                  </Td>
                  <Td className="align-top">{o.totals.total} €</Td>
                  <Td className="align-top">
                    <div className="flex items-center gap-2">
                      <Link to={`/order/${o.id}/success`} className="text-sky-700 hover:underline">Detalji</Link>
                      <button
                        onClick={() => canCancel && cancelByUser(o.id)}
                        disabled={!canCancel}
                        className={`px-3 py-1 rounded border ${canCancel ? "hover:bg-gray-100" : "opacity-50 cursor-not-allowed"}`}
                      >
                        Otkaži
                      </button>
                    </div>

                    <div className="mt-3 space-y-2">
                      {o.items.map((it, idx) => {
                        const already = userHasReviewed(it.petId, user.id);
                        return (
                          <div key={idx} className="border rounded p-2">
                            <div className="font-medium">{it.name} — {it.price} €</div>
                            {isDelivered ? (
                              already ? (
                                <div className="text-green-700 text-sm mt-1">
                                  Hvala! Ocenili ste ovog ljubimca.
                                </div>
                              ) : (
                                <div className="grid sm:grid-cols-4 gap-2 mt-2">
                                  <div>
                                    <label className="text-sm font-medium">Ocena (1–5)</label>
                                    <input
                                      type="number"
                                      min="1"
                                      max="5"
                                      className="mt-1 w-full border rounded-lg px-2 py-1"
                                      value={forms[it.petId]?.rating || ""}
                                      onChange={(e) =>
                                        setForms((x) => ({
                                          ...x,
                                          [it.petId]: { ...(x[it.petId] || {}), rating: e.target.value },
                                        }))
                                      }
                                    />
                                  </div>
                                  <div className="sm:col-span-3">
                                    <label className="text-sm font-medium">Komentar (opciono)</label>
                                    <input
                                      className="mt-1 w-full border rounded-lg px-2 py-1"
                                      value={forms[it.petId]?.comment || ""}
                                      onChange={(e) =>
                                        setForms((x) => ({
                                          ...x,
                                          [it.petId]: { ...(x[it.petId] || {}), comment: e.target.value },
                                        }))
                                      }
                                      placeholder="Kako ste zadovoljni?"
                                    />
                                  </div>
                                  <div className="sm:col-span-4 text-right">
                                    <button
                                      onClick={() => onSaveReview(o, it)}
                                      className="px-3 py-1 rounded bg-sky-600 text-white hover:bg-sky-700"
                                    >
                                      Sačuvaj ocenu
                                    </button>
                                  </div>
                                </div>
                              )
                            ) : (
                              <div className="text-xs text-gray-500 mt-1">
                                Ocenjivanje je dostupno nakon isporuke.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }) { return <th className="text-left font-medium px-3 py-2">{children}</th>; }
function Td({ children, className = "", ...rest }) { return <td className={`px-3 py-2 ${className}`} {...rest}>{children}</td>; }