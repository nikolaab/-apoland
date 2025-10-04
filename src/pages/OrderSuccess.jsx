import { Link, useLocation, useParams } from "react-router-dom";
import { useOrders } from "../context/OrdersContext";

export default function OrderSuccess() {
  const { id } = useParams();
  const location = useLocation();
  const { byId } = useOrders();
  const order = byId(id);

  if (!order) return <div className="text-gray-700">Nepostojeća porudžbina.</div>;

  const successMsg =
    location.state?.success ||
    "Porudžbina uspešno kreirana 🎉";

  const paymentNote =
    order.payment.method === "gotovina"
      ? "Plaćanje gotovinom pri preuzimanju."
      : order.payment.status === "Placena"
      ? "Plaćanje karticom uspešno primljeno."
      : "Plaćanje je u toku.";

  return (
    <div className="grid gap-6">
      <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-800">
        <div className="font-semibold text-lg">{successMsg}</div>
        <div className="text-sm mt-1">
          ID: <span className="font-mono">{order.id}</span> • Status porudžbine:{" "}
          <b>{order.status}</b> • Status plaćanja: <b>{order.payment.status}</b>
        </div>
        <div className="text-sm mt-1">{paymentNote}</div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl p-4 shadow grid gap-4">
          <Section title="Kupac i adresa">
            <div>{order.customer.firstName} {order.customer.lastName}</div>
            <div>{order.customer.address}, {order.customer.city}</div>
            <div>{order.customer.phone}</div>
            <div className="text-gray-600">{order.customer.email}</div>
          </Section>

          <Section title="Način plaćanja">
            <div>
              {order.payment.method === "gotovina" ? "Gotovina pri preuzimanju" : "Kartica (online)"} —{" "}
              <b>{order.payment.status}</b>
            </div>
          </Section>

          <Section title="Sadržaj porudžbine">
            <ul className="list-disc ml-5">
              {order.items.map((i, idx) => (
                <li key={idx} className="text-gray-800">
                  {i.name} — {i.price} €
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="bg-white rounded-xl p-4 shadow h-fit">
          <h3 className="text-lg font-semibold mb-2">Ukupno</h3>
          <Row label="Proizvodi" value={`${order.totals.itemsTotal} €`} />
          <Row label="Dostava" value={`${order.totals.delivery} €`} />
          <div className="border-t mt-2 pt-2 flex justify-between font-semibold">
            <span>Za plaćanje</span>
            <span>{order.totals.total} €</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/search" className="px-4 py-2 rounded-lg border text-center hover:bg-gray-100">
              Nastavi kupovinu
            </Link>
            <Link to="/" className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 text-center">
              Početna
            </Link>
          </div>
        </div>
      </div>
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
function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}