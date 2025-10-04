
import { useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { pets } from "../data/pets";
import { ageLabel } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import useAuthGuard from "../hooks/useAuthGuard";
import { getLocalReviews, calcAvgRating } from "../utils/reviews";

export default function PetDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pet = useMemo(() => pets.find((p) => p.id === id), [id]);

  const { user, isFavoritePet, toggleFavoritePet } = useAuth();
  const { requireAuth } = useAuthGuard();
  const { add } = useCart();

  const [addedNotice, setAddedNotice] = useState("");

  const seedReviews =
    pet?.reviews?.map((r) => ({
      userName: r.user,
      rating: r.rating,
      comment: r.comment,
      createdAt: "",
    })) || [];
  const localReviews = getLocalReviews(id);
  const allReviews = [...seedReviews, ...localReviews];
  const avg = calcAvgRating(allReviews);

  if (!pet) {
    return (
      <div className="text-gray-700">
        Nije pronađen ljubimac.{" "}
        <Link to="/search" className="text-sky-700 underline">
          Nazad na pretragu
        </Link>
      </div>
    );
  }

  const fav = user ? isFavoritePet(id) : false;

  const onToggleFav = () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/pet/${id}` } } });
      return;
    }
    toggleFavoritePet(id);
  };

  const handleReserve = () => {
    requireAuth(() => {
      add(pet);
      setAddedNotice(`Rezervacija dodata u korpu: ${pet.name}`);
      navigate("/cart", { state: { notice: `Dodato u korpu: ${pet.name}` } });
    });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="relative bg-white rounded-xl p-4 shadow">
        <img
          src={pet.images?.[0] || "/img/pets/fallback.jpg"}
          onError={(e) => (e.currentTarget.src = "/img/pets/fallback.jpg")}
          alt={pet.name}
          className="w-full aspect-[4/3] object-cover rounded-lg"
        />
        <button
          onClick={onToggleFav}
          title={fav ? "Ukloni iz omiljenih" : "Dodaj u omiljene"}
          className="absolute top-5 right-5 rounded-full bg-white/90 backdrop-blur px-3 py-2 shadow hover:bg-white"
        >
          {fav ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow space-y-3">
        <h1 className="text-2xl font-bold">{pet.name}</h1>
        <div className="text-gray-700">
          {pet.type} • {pet.breed} • {ageLabel(pet.ageMonths)} • {pet.size}
        </div>
        <div className="text-gray-600">Poreklo: {pet.origin}</div>
        <div className="text-amber-700">
          Prosečna ocena: <b>{avg}</b>/5 ({allReviews.length} recenzija)
        </div>
        <div className="border-t pt-3">{pet.description}</div>

        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={handleReserve}
            className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
          >
            Rezerviši / Dodaj u korpu — {pet.price} €
          </button>
          <Link
            to="/search"
            className="px-4 py-2 rounded-lg border hover:bg-gray-100"
          >
            Nazad na pretragu
          </Link>
        </div>

        {addedNotice && (
          <div className="p-3 rounded-lg bg-green-50 text-green-700">
            {addedNotice}
          </div>
        )}
      </div>

      <div className="lg:col-span-2 bg-white rounded-xl p-4 shadow">
        <h2 className="text-xl font-semibold mb-2">Recenzije kupaca</h2>
        {allReviews.length ? (
          <ul className="space-y-2">
            {allReviews.map((r, idx) => (
              <li key={idx} className="border rounded-lg p-3">
                <div className="font-medium">{r.userName || "Kupac"}</div>
                <div className="text-amber-700 text-sm">Ocena: {r.rating}/5</div>
                {r.comment && (
                  <div className="text-gray-700 text-sm mt-1">{r.comment}</div>
                )}
                {r.createdAt && (
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(r.createdAt).toLocaleString?.() || r.createdAt}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-gray-600">Još nema recenzija.</div>
        )}
      </div>
    </div>
  );
}