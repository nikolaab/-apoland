// src/components/Agent.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { pets } from "../data/pets";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import useAuthGuard from "../hooks/useAuthGuard";
import { getLocalReviews, calcAvgRating } from "../utils/reviews";

function withAvg(list) {
  return list.map((p) => {
    const seed = (p.reviews || []).map((r) => ({ rating: r.rating }));
    const local = getLocalReviews(p.id);
    return { ...p, _avgRating: calcAvgRating([...seed, ...local]) };
  });
}

export default function Agent() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "agent", type: "text", text: "Cao, ja sam Šapobot. Biće mi zadovoljstvo da ti pomognem!" }
  ]);
  const [input, setInput] = useState("");
  const listRef = useRef(null);

  const { user } = useAuth();
  const { add } = useCart();
  const { requireAuth } = useAuthGuard();
  const navigate = useNavigate();

  const allPets = useMemo(() => withAvg(pets), []);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  function topRated(n = 3) {
    return [...allPets].sort((a, b) => (b._avgRating - a._avgRating) || (a.price - b.price)).slice(0, n);
  }
  function cheapest(n = 3) {
    return [...allPets].sort((a, b) => a.price - b.price).slice(0, n);
  }
  function mostExpensive(n = 3) {
    return [...allPets].sort((a, b) => b.price - a.price).slice(0, n);
  }

  const handleSend = () => {
    const raw = input.trim();
    if (!raw) return;
    setMessages((m) => [...m, { role: "user", type: "text", text: raw }]);
    setInput("");

    const q = raw.toLowerCase();

    // Poruka Cao
    if (q === "cao" || q === "ćao" || q === "cao!" || q === "ćao!") {
      const name = user?.name?.trim() || "Guest";
      pushText(`Cao, ${name}. Kako mogu da ti pomognem danas?`);
      return;
    }

    // Prikazi pse
    if (q === "prikazi pse" || q === "prikaži pse") {
      pushText("Otvorite pretragu samo za pse:");
      pushLink("http://localhost:5173/search?type=pas", "/search?type=pas");
      return;
    }

    // Prikaz najboljih
    if (q === "prikazi najbolje ljubimce" || q === "prikaži najbolje ljubimce") {
      const list = topRated(3);
      if (!list.length) return pushText("Nema rezultata.");
      pushCards("Top 3 najbolje ocenjena ljubimca", list);
      return;
    }

    // Prikaz najjeftinijih 
    if (q === "prikazi najjeftinije ljubimce" || q === "prikaži najjeftinije ljubimce") {
      const list = cheapest(3);
      if (!list.length) return pushText("Nema rezultata.");
      pushCards("Top 3 najjeftinija ljubimca", list);
      return;
    }

    // Prikazz njaskupljih
    if (q === "prikazi najskuplje ljubimce" || q === "prikaži najskuplje ljubimce") {
      const list = mostExpensive(3);
      if (!list.length) return pushText("Nema rezultata.");
      pushCards("Top 3 najskuplja ljubimca", list);
      return;
    }

    // Doodaj
    if (q.startsWith("dodaj ")) {
      const nameQuery = raw.slice(6).trim().toLowerCase();
      const pet =
        allPets.find((p) => p.name.toLowerCase() === nameQuery) ||
        allPets.find((p) => p.name.toLowerCase().includes(nameQuery));
      if (!pet) {
        pushText("Nisam našao ljubimca sa tim imenom. Pokušaj tačan naziv.");
        return;
      }
      requireAuth(() => {
        add(pet);
        pushText(`✅ Dodato u korpu: ${pet.name}. Otvaram korpu…`);
        navigate("/cart", { state: { notice: `Dodato u korpu: ${pet.name}` } });
      });
      return;
    }

    pushText("Razumem: 'Cao', 'Prikazi pse', 'Prikazi najbolje/najjeftinije/najskuplje ljubimce', ili 'Dodaj <ime>'.");
  };

  function pushText(text) {
    setMessages((m) => [...m, { role: "agent", type: "text", text }]);
  }
  function pushLink(href, pretty) {
    setMessages((m) => [...m, { role: "agent", type: "link", href, pretty }]);
  }
  function pushCards(title, items) {
    const payload = items.map((p) => ({
      id: p.id,
      name: p.name,
      img: p.images?.[0] || "/img/pets/fallback.jpg",
      price: p.price,
      rating: p._avgRating ?? 0,
    }));
    setMessages((m) => [...m, { role: "agent", type: "cards", title, items: payload }]);
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 rounded-full px-4 py-3 shadow-lg bg-sky-600 text-white hover:bg-sky-700"
        aria-label="Otvori agenta"
      >
        💬 Šapobot
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 w-[min(95vw,380px)] h-[520px] bg-white border shadow-2xl rounded-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <div className="font-semibold">Agent</div>
            <button onClick={() => setOpen(false)} className="text-sm text-gray-600 hover:text-gray-800">Zatvori</button>
          </div>

          <div ref={listRef} className="flex-1 overflow-auto p-3 space-y-3">
            {messages.map((m, idx) => (
              <Message key={idx} {...m} />
            ))}
          </div>

          <div className="p-3 border-t flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="npr. Prikazi pse ili Dodaj Luna"
              className="flex-1 border rounded-lg px-3 py-2"
            />
            <button onClick={handleSend} className="px-3 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700">
              Pošalji
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Message({ role, type, text, href, pretty, title, items }) {
  const isUser = role === "user";

  if (type === "text") {
    return (
      <div className={`max-w-[85%] ${isUser ? "ml-auto text-right" : ""}`}>
        <div className={`px-3 py-2 rounded-2xl whitespace-pre-line break-words ${isUser ? "bg-sky-600 text-white" : "bg-gray-100 text-gray-800"}`}>
          {text}
        </div>
      </div>
    );
  }

  if (type === "link") {
    return (
      <div className="max-w-[95%]">
        <div className="px-3 py-2 rounded-2xl bg-gray-100 text-gray-800">
          <div className="text-sm mb-1">➡️ Brzi link</div>
          <Link to={pretty} className="text-sky-700 underline break-all">{href}</Link>
        </div>
      </div>
    );
  }

  if (type === "cards") {
    return (
      <div className="max-w-[95%]">
        <div className="px-3 py-2 rounded-2xl bg-gray-100 text-gray-800">
          <div className="font-semibold mb-2">{title}</div>
          <div className="grid grid-cols-1 gap-2">
            {items.map((p) => (
              <CardItem key={p.id} item={p} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function CardItem({ item }) {
  return (
    <div className="flex gap-3 items-center bg-white border rounded-xl p-2">
      <img
        src={item.img}
        onError={(e) => (e.currentTarget.src = "/img/pets/fallback.jpg")}
        alt={item.name}
        className="w-16 h-16 object-cover rounded-lg"
      />
      <div className="flex-1">
        <div className="font-medium">{item.name}</div>
        <div className="text-sm text-gray-600">Ocena: {item.rating}/5 · {item.price} €</div>
      </div>
      <Link to={`/pet/${item.id}`} className="px-2 py-1 text-sm rounded border hover:bg-gray-100">
        Detalji
      </Link>
    </div>
  );
}