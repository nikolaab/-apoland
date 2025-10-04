import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { pets } from "../data/pets";
import { ageLabel } from "../utils/format";
import { inText, inRange, equalsOrAny } from "../utils/search";
import { getLocalReviews, calcAvgRating } from "../utils/reviews";

const TYPES = ["pas", "mačka", "ptica", "riba", "glodar", "zec", "gmizanac"];
const SIZES = ["mali", "srednji", "veliki"];
const PAGE_SIZE = 9;

function avgFromAllReviews(pet) {
  const seed = (pet.reviews || []).map((r) => ({ rating: r.rating }));
  const local = getLocalReviews(pet.id);
  const all = [...seed, ...local];
  return calcAvgRating(all);
}

export default function Search() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type") || "";

  const [qName, setQName] = useState("");
  const [qDesc, setQDesc] = useState("");
  const [qType, setQType] = useState(initialType);
  const [qSize, setQSize] = useState("");
  const [qOrigin, setQOrigin] = useState("");
  const [qBreed, setQBreed] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [ratingMin, setRatingMin] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQType(initialType);
    setPage(1);
  }, [initialType]);

  const handleSet = (fn) => (e) => {
    fn(e.target.value);
    setPage(1);
  };

  const clearAll = () => {
    setQName("");
    setQDesc("");
    setQType("");
    setQSize("");
    setQOrigin("");
    setQBreed("");
    setAgeMin("");
    setAgeMax("");
    setPriceMin("");
    setPriceMax("");
    setRatingMin("");
    setPage(1);
  };

  const petsWithAvg = useMemo(() => {
    return pets.map((p) => ({
      ...p,
      _avgRating: avgFromAllReviews(p),
    }));
  }, []);

  const filtered = useMemo(() => {
    return petsWithAvg.filter((p) => {
      const passName = inText(p.name, qName);
      const passDesc = inText(p.description, qDesc);
      const passType = equalsOrAny(p.type, qType);
      const passSize = equalsOrAny(p.size, qSize);
      const passOrigin = inText(p.origin, qOrigin);
      const passBreed = inText(p.breed, qBreed);
      const passAge = inRange(p.ageMonths, ageMin, ageMax);
      const passPrice = inRange(p.price, priceMin, priceMax);
      const passRate = ratingMin === "" ? true : (p._avgRating ?? 0) >= +ratingMin;

      return (
        passName &&
        passDesc &&
        passType &&
        passSize &&
        passOrigin &&
        passBreed &&
        passAge &&
        passPrice &&
        passRate
      );
    });
  }, [
    petsWithAvg,
    qName,
    qDesc,
    qType,
    qSize,
    qOrigin,
    qBreed,
    ageMin,
    ageMax,
    priceMin,
    priceMax,
    ratingMin,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paged = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">Pretraga ljubimaca</h1>

      <div className="bg-white rounded-xl p-4 shadow grid gap-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium">Naziv</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qName}
              onChange={handleSet(setQName)}
              placeholder="npr. Luna"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Opis / smernice</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qDesc}
              onChange={handleSet(setQDesc)}
              placeholder="mirna, trening..."
            />
          </div>

          <div>
            <label className="text-sm font-medium">Vrsta</label>
            <select
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qType}
              onChange={handleSet(setQType)}
            >
              <option value="">Sve</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Veličina</label>
            <select
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qSize}
              onChange={handleSet(setQSize)}
            >
              <option value="">Sve</option>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Poreklo</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qOrigin}
              onChange={handleSet(setQOrigin)}
              placeholder="npr. Srbija"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Rasa</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={qBreed}
              onChange={handleSet(setQBreed)}
              placeholder="npr. Labrador, Betta..."
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-sm font-medium">Starost min (meseci)</label>
              <input
                type="number"
                min="0"
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={ageMin}
                onChange={handleSet(setAgeMin)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Starost max (meseci)</label>
              <input
                type="number"
                min="0"
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={ageMax}
                onChange={handleSet(setAgeMax)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-sm font-medium">Cena min (€)</label>
              <input
                type="number"
                min="0"
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={priceMin}
                onChange={handleSet(setPriceMin)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Cena max (€)</label>
              <input
                type="number"
                min="0"
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={priceMax}
                onChange={handleSet(setPriceMax)}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Minimalna ocena</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.5"
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={ratingMin}
              onChange={handleSet(setRatingMin)}
              placeholder="npr. 4"
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={clearAll} className="px-3 py-2 rounded-lg border hover:bg-gray-100">
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {paged.map((p) => (
          <Link
            key={p.id}
            to={`/pet/${p.id}`}
            className="bg-white rounded-xl p-4 shadow hover:shadow-md transition"
          >
            <img
              src={p.images?.[0] || "/img/pets/fallback.jpg"}
              onError={(e) => (e.currentTarget.src = "/img/pets/fallback.jpg")}
              alt={p.name}
              className="w-full h-40 object-cover rounded-lg mb-3"
            />
            <div className="text-lg font-semibold">{p.name}</div>
            <div className="text-sm text-gray-600">
              {p.type} • {p.breed} • {ageLabel(p.ageMonths)} • {p.size}
            </div>
            <div className="mt-2 font-medium">{p.price} €</div>
            <div className="text-sm text-amber-700 mt-2">Ocena: {p._avgRating}/5</div>
            <div className="text-sm text-gray-700 mt-2 line-clamp-2">{p.description}</div>
          </Link>
        ))}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setPage} />

      {filtered.length === 0 && (
        <div className="text-gray-600">Nema rezultata za zadate kriterijume.</div>
      )}
    </div>
  );
}

function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-2">
      <button
        onClick={() => onChange(Math.max(1, page - 1))}
        className="px-3 py-1 rounded border hover:bg-gray-100 disabled:opacity-50"
        disabled={page === 1}
      >
        ‹
      </button>

      {pages.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`px-3 py-1 rounded border ${
            n === page ? "bg-sky-200 border-sky-300" : "hover:bg-gray-100"
          }`}
        >
          {n}
        </button>
      ))}

      <button
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        className="px-3 py-1 rounded border hover:bg-gray-100 disabled:opacity-50"
        disabled={page === totalPages}
      >
        ›
      </button>
    </div>
  );
}