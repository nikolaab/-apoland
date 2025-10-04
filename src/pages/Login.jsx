import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      login({ email, password });
      navigate(from);
    } catch (err) {
      setError(err.message || "Greška prilikom prijave.");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl p-6 shadow">
      <h1 className="text-2xl font-bold mb-4">Prijava</h1>

      {error && <div className="mb-3 p-3 rounded bg-red-50 text-red-700">{error}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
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
        <button className="mt-2 px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700">
          Prijavi se
        </button>
      </form>

      
    </div>
  );
}