import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "sapoland_users";
const CURRENT_KEY = "sapoland_user";

function loadUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}
function findByEmail(list, email) {
  return list.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
function emailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function seedAdminIfMissing() {
  const users = loadUsers();
  const adminEmail = "admin@sapoland.rs";
  if (!findByEmail(users, adminEmail)) {
    users.push({
      id: crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
      name: "Admin Šapoland",
      email: adminEmail,
      password: "admin123",
      role: "admin",
      profile: {
        firstName: "Admin",
        lastName: "Šapoland",
        phone: "060000000",
        address: "Ulica 1",
        city: "Beograd",
        favorites: ["pas", "mačka"],      // omiljene VRSTE
        favoritePets: [],                 // omiljeni LJUBIMCI (IDs)
      },
    });
    saveUsers(users);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    seedAdminIfMissing();
    const raw = localStorage.getItem(CURRENT_KEY);
    if (raw) setUser(JSON.parse(raw));
  }, []);

  const listUsers = () => loadUsers();

  const register = ({ firstName, lastName, email, password, favorites }) => {
    if (!emailValid(email)) throw new Error("Neispravan email format.");
    if (!password) throw new Error("Unesi lozinku.");

    const users = loadUsers();
    if (findByEmail(users, email)) throw new Error("Nalog sa tim emailom već postoji.");

    const name = `${firstName || ""} ${lastName || ""}`.trim() || (email.split("@")[0] ?? "Kupac");
    const newUser = {
      id: crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
      name,
      email,
      password,
      role: "user",
      profile: {
        firstName: firstName || "",
        lastName: lastName || "",
        phone: "",
        address: "",
        city: "",
        favorites: Array.isArray(favorites) ? favorites : [], // vrste
        favoritePets: [],                                      // ljubimci (IDs)
      },
    };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(CURRENT_KEY, JSON.stringify(newUser));
    setUser(newUser);
  };

  const login = ({ email, password }) => {
    const users = loadUsers();
    const u = findByEmail(users, email);
    if (!u) throw new Error("Nalog ne postoji.");
    if ((u.password || "") !== (password || "")) throw new Error("Pogrešna lozinka.");
    localStorage.setItem(CURRENT_KEY, JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_KEY);
    setUser(null);
  };

  
  const updateProfile = (patch) => {
    if (!user) return;
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) return;

    let newEmail = users[idx].email;
    if (typeof patch.email === "string" && patch.email.trim() && patch.email !== users[idx].email) {
      if (!emailValid(patch.email)) throw new Error("Neispravan email format.");
      if (findByEmail(users, patch.email)) throw new Error("Email je već zauzet.");
      newEmail = patch.email;
    }

    const updated = {
      ...users[idx],
      email: newEmail,
      name: patch.name ?? users[idx].name,
      profile: {
        ...users[idx].profile,
        ...(patch.profile || {}),
        favoritePets: users[idx].profile.favoritePets || [], // sigurnost
      },
    };

    users[idx] = updated;
    saveUsers(users);
    localStorage.setItem(CURRENT_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  // Omiljeni LJUBIMCI (po ID-u)
  const isFavoritePet = (petId) =>
    !!user?.profile?.favoritePets?.includes(petId);

  const toggleFavoritePet = (petId) => {
    if (!user) return;
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) return;
    const current = users[idx].profile.favoritePets || [];
    const nextFavs = current.includes(petId)
      ? current.filter((id) => id !== petId)
      : [petId, ...current];

    users[idx] = {
      ...users[idx],
      profile: { ...users[idx].profile, favoritePets: nextFavs },
    };
    saveUsers(users);
    localStorage.setItem(CURRENT_KEY, JSON.stringify(users[idx]));
    setUser(users[idx]);
  };

  return (
    <AuthContext.Provider
      value={{ user, register, login, logout, updateProfile, listUsers, isFavoritePet, toggleFavoritePet }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);