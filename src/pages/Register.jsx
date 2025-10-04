// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TYPES = ["pas", "mačka", "ptica", "riba", "glodar", "zec", "gmizanac"];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [favorites, setFavorites] = useState([]);
  const [error, setError]         = useState("");

  const toggleFav = (t) => {
    setFavorites((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      register({ firstName, lastName, email, password, favorites });
      navigate("/");
    } catch (err) {
      setError(err.message || "Greška prilikom registracije.");
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-xl p-6 shadow">
      <h1 className="text-2xl font-bold mb-4">Registracija</h1>

      {error && <div className="mb-3 p-3 rounded bg-red-50 text-red-700">{error}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Ime</label>
            <input className="mt-1 w-full border rounded-lg px-3 py-2"
              value={firstName} onChange={(e)=>setFirstName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Prezime</label>
            <input className="mt-1 w-full border rounded-lg px-3 py-2"
              value={lastName} onChange={(e)=>setLastName(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Email</label>
          <input type="email" className="mt-1 w-full border rounded-lg px-3 py-2"
            value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="primer@domen.com" />
        </div>

        <div>
          <label className="text-sm font-medium">Lozinka</label>
          <input type="password" className="mt-1 w-full border rounded-lg px-3 py-2"
            value={password} onChange={(e)=>setPassword(e.target.value)} />
        </div>

        <div>
          <div className="text-sm font-medium mb-1">Omiljene vrste</div>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <label key={t} className="flex items-center gap-2 border rounded-lg px-3 py-2">
                <input
                  type="checkbox"
                  checked={favorites.includes(t)}
                  onChange={() => toggleFav(t)}
                />
                <span className="text-sm">{t}</span>
              </label>
            ))}
          </div>
        </div>

        <button className="mt-2 px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700">
          Registruj se
        </button>
      </form>
    </div>
  );
}