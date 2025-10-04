import { useMemo, useState } from "react";
import { useOrders } from "../context/OrdersContext";
import { useAuth } from "../context/AuthContext";

const ADMIN_STATUSES = ["Kreirana", "U obradi", "Poslata","Isporucena" , "Vraćena", "Otkazano"];

export default function AdminDashboard() {
  const { orders, setStatus, setPaymentStatus } = useOrders();
  const { listUsers } = useAuth();
  const users = listUsers();

  const [tab, setTab] = useState("orders"); 
  const [q, setQ] = useState("");

  const usersById = useMemo(() => {
    const m = new Map();
    users.forEach(u => m.set(u.id, u));
    return m;
  }, [users]);

  const filteredOrders = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return orders;
    return orders.filter((o) => {
      const acc = usersById.get(o.userId);
      const hay = [
        o.id,
        o.customer.firstName, o.customer.lastName, o.customer.city,
        acc?.name, acc?.email,
      ].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(term);
    });
  }, [orders, q, usersById]);

  const filteredUsers = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) =>
      [u.name, u.email, u.profile?.city, (u.profile?.favorites || []).join(" ")]
        .filter(Boolean).join(" ").toLowerCase().includes(term)
    );
  }, [users, q]);

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Admin panel</h1>

      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg border overflow-hidden">
          <button
            className={`px-3 py-2 text-sm ${tab === "orders" ? "bg-sky-600 text-white" : "bg-white"}`}
            onClick={() => setTab("orders")}
          >
            Porudžbine
          </button>
          <button
            className={`px-3 py-2 text-sm ${tab === "users" ? "bg-sky-600 text-white" : "bg-white"}`}
            onClick={() => setTab("users")}
          >
            Profili
          </button>
        </div>
        <input
          className="border rounded-lg px-3 py-2 w-full max-w-md"
          placeholder={tab === "orders" ? "Pretraga po ID, akauntu, kupcu, gradu..." : "Pretraga po imenu, emailu, gradu..."}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="text-sm text-gray-600">
          {tab === "orders" ? filteredOrders.length : filteredUsers.length} rezultata
        </div>
      </div>

      {tab === "orders" ? (
        <OrdersTable
          orders={filteredOrders}
          usersById={usersById}
          setStatus={setStatus}
          setPaymentStatus={setPaymentStatus}
        />
      ) : (
        <UsersTable users={filteredUsers} />
      )}
    </div>
  );
}

function OrdersTable({ orders, usersById, setStatus, setPaymentStatus }) {
  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-700">
          <tr>
            <Th>ID</Th>
            <Th>Akaunt (nalog)</Th>
            <Th>Kupac (pošiljka)</Th>
            <Th>Adresa</Th>
            <Th>Iznos</Th>
            <Th>Status</Th>
            <Th>Plaćanje</Th>
            <Th>Stavke</Th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const acc = usersById.get(o.userId);
            const accLabel = acc ? `${acc.name || "(bez imena)"} · ${acc.email}` : "(nepoznat nalog)";
            const kupacLabel = `${o.customer.firstName} ${o.customer.lastName}`.trim() || "(—)";
            return (
              <tr key={o.id} className="border-t align-top">
                <Td className="font-mono">{o.id.slice(0, 8)}</Td>
                <Td>{accLabel}</Td>
                <Td>{kupacLabel}</Td>
                <Td>{o.customer.address}, {o.customer.city}</Td>
                <Td>{o.totals.total} €</Td>

                <Td>
                  <select
                    className="border rounded px-2 py-1"
                    value={o.status}
                    onChange={(e) => setStatus(o.id, e.target.value)}
                  >
                    {ADMIN_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Td>

                <Td>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-gray-100">
                      {o.payment.method === "gotovina" ? "Gotovina" : "Kartica"} / {o.payment.status}
                    </span>
                    {o.payment.method === "kartica" && o.payment.status !== "Placena" && (
                      <button
                        onClick={() => setPaymentStatus(o.id, "Placena")}
                        className="text-xs px-2 py-1 rounded bg-sky-600 text-white hover:bg-sky-700"
                      >
                        Označi kao plaćeno
                      </button>
                    )}
                  </div>
                </Td>

                <Td>
                  <details>
                    <summary className="cursor-pointer text-sky-700">Prikaži</summary>
                    <ul className="mt-1 text-gray-700">
                      {o.items.map((it, idx) => (
                        <li key={idx}>• {it.name} — {it.price} €</li>
                      ))}
                    </ul>
                  </details>
                </Td>
              </tr>
            );
          })}
          {!orders.length && (
            <tr>
              <Td colSpan={8} className="text-center text-gray-600 py-6">Nema porudžbina</Td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function UsersTable({ users }) {
  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-700">
          <tr>
            <Th>ID</Th>
            <Th>Ime i prezime</Th>
            <Th>Email</Th>
            <Th>Uloga</Th>
            <Th>Grad</Th>
            <Th>Omiljene vrste</Th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <Td className="font-mono">{u.id.slice(0, 8)}</Td>
              <Td>{u.name}</Td>
              <Td>{u.email}</Td>
              <Td>{u.role}</Td>
              <Td>{u.profile?.city || "—"}</Td>
              <Td>{(u.profile?.favorites || []).join(", ") || "—"}</Td>
            </tr>
          ))}
          {!users.length && (
            <tr>
              <Td colSpan={6} className="text-center text-gray-600 py-6">Nema profila</Td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }) { return <th className="text-left font-medium px-3 py-2">{children}</th>; }
function Td({ children, className = "", ...rest }) { return <td className={`px-3 py-2 ${className}`} {...rest}>{children}</td>; }