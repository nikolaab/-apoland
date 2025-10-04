import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { pets } from "../data/pets";

export default function Profile() {
  const { user, updateProfile, isFavoritePet, toggleFavoritePet } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("account"); 
  const [msg, setMsg] = useState("");

  // guard provera
  useEffect(() => {
    if (!user) navigate("/login", { state: { from: { pathname: "/profile" } } });
  }, [user, navigate]);
  if (!user) return null;

  const [firstName, setFirstName] = useState(user.profile.firstName || "");
  const [lastName, setLastName] = useState(user.profile.lastName || "");
  const [email, setEmail] = useState(user.email || "");

  const [phone, setPhone] = useState(user.profile.phone || "");
  const [address, setAddress] = useState(user.profile.address || "");
  const [city, setCity] = useState(user.profile.city || "");

  const favPets = useMemo(() => {
    const ids = user.profile.favoritePets || [];
    return ids.map((id) => pets.find((p) => p.id === id)).filter(Boolean);
  }, [user]);

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(""), 1800); };

  const saveAccount = () => {
    const name = `${firstName} ${lastName}`.trim() || user.name;
    try {
      updateProfile({
        name,
        email,
        profile: { firstName, lastName },
      });
      flash("Nalog je sačuvan.");
    } catch (e) {
      flash(e.message || "Greška pri čuvanju.");
    }
  };

  const saveAddress = () => {
    updateProfile({ profile: { phone, address, city } });
    flash("Adresa je sačuvana.");
  };

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Moj profil</h1>

      {msg && <div className="p-3 rounded-lg bg-green-50 text-green-700">{msg}</div>}

      <div className="inline-flex rounded-lg border overflow-hidden">
        <TabBtn label="Informacije" active={tab==="account"} onClick={()=>setTab("account")} />
        <TabBtn label="Adresa" active={tab==="address"} onClick={()=>setTab("address")} />
        <TabBtn label="Omiljeni ljubimci" active={tab==="favorites"} onClick={()=>setTab("favorites")} />
      </div>

      {tab === "account" && (
        <Card title="Informacije i detalji naloga">
          <div className="grid sm:grid-cols-2 gap-3">
            <Text label="Ime" value={firstName} onChange={setFirstName} />
            <Text label="Prezime" value={lastName} onChange={setLastName} />
            <div className="sm:col-span-2">
              <Text label="Email (može se menjati)" value={email} onChange={setEmail} />
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button onClick={saveAccount} className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700">
              Sačuvaj
            </button>
          </div>
        </Card>
      )}

      {tab === "address" && (
        <Card title="Adresa i kontakt">
          <div className="grid sm:grid-cols-2 gap-3">
            <Text label="Telefon" value={phone} onChange={setPhone} />
            <Text label="Grad" value={city} onChange={setCity} />
            <div className="sm:col-span-2">
              <Text label="Adresa" value={address} onChange={setAddress} />
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button onClick={saveAddress} className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700">
              Sačuvaj
            </button>
          </div>
        </Card>
      )}

      {tab === "favorites" && (
        <Card title="Omiljeni ljubimci">
          {favPets.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favPets.map((p) => (
                <div key={p.id} className="bg-white rounded-xl p-3 shadow">
                  <Link to={`/pet/${p.id}`}>
                    <img
                      src={p.images?.[0] || "/img/pets/fallback.jpg"}
                      onError={(e) => (e.currentTarget.src = "/img/pets/fallback.jpg")}
                      alt={p.name}
                      className="w-full h-36 object-cover rounded-lg"
                    />
                  </Link>
                  <div className="mt-2 font-semibold">{p.name}</div>
                  <div className="text-sm text-gray-600">{p.type} • {p.breed}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <Link to={`/pet/${p.id}`} className="text-sky-700 hover:underline">Detalji</Link>
                    <button
                      onClick={() => { toggleFavoritePet(p.id); }}
                      className="px-2 py-1 rounded border hover:bg-gray-100"
                      title="Ukloni iz omiljenih"
                    >
                      ❤️ Ukloni
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-700">
              Nema omiljenih ljubimaca. Otvori <Link to="/search" className="text-sky-700 underline">Pretragu</Link> i dodaj iz detalja ljubimca.
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      {children}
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
function TabBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 text-sm ${active ? "bg-sky-600 text-white" : "bg-white"}`}
    >
      {label}
    </button>
  );
}