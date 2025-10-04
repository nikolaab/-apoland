import { NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, User, PawPrint } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const linkBase =
  "flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium hover:bg-sky-100 transition";
const linkActive = "bg-sky-200 text-sky-900";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `${linkBase} ${isActive ? linkActive : "text-gray-700"}`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/"); // posle odjave vrati na početnu
  };

  return (
    <header className="border-b bg-white shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <NavLink
          to="/"
          className="flex items-center gap-2 text-2xl font-extrabold text-sky-600 tracking-wide"
        >
          Šapoland
          <PawPrint size={26} className="text-sky-500" />
        </NavLink>

        <nav className="flex gap-2">
          <NavItem to="/search">
            <Search size={18} /> <span>Pretraga</span>
          </NavItem>
          <NavItem to="/cart">
            <ShoppingCart size={18} /> <span>Korpa</span>
          </NavItem>

          {user ? (
            <>
              {user && (<NavItem to="/orders">Moje porudzbine</NavItem>)}
              {user.role === "admin" && (
                <NavItem to="admin">Admin panel</NavItem>
              ) }
              <NavItem to="/profile">
                <User size={18} /> <span>Profil</span>
              </NavItem>
              <button
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg text-sm font-medium bg-sky-600 text-white hover:bg-sky-700"
              >
                Odjava
              </button>
            </>
          ) : (
            <>
              <NavItem to="/login">Prijava</NavItem>
              <NavItem to="/register">Registracija</NavItem>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}