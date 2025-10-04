
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="grid gap-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border">
        <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-72 h-72 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="relative px-6 py-12 sm:px-10 sm:py-16 lg:px-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              Dobrodošli u <span className="text-sky-700">Šapoland</span>
              <span className="ml-3 inline-block align-middle">🐾</span>
            </h1>
            <p className="mt-4 text-lg text-gray-700">
              Mesto gde pronalaziš idealnog prijatelja: psi, mačke, ptice, ribice i još mnogo toga.
              Pretraži, rezerviši i uživaj – jednostavno i brzo.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/search?type=pas"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-white hover:bg-sky-700 shadow"
              >
                🐶 Pretraži pse
              </Link>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border hover:bg-white/60"
              >
                🔎 Svi ljubimci
              </Link>
            </div>
          </div>
        </div>
      </section>

<section className="relative">
        <div className="mx-auto max-w-5xl">
          <div className="relative rounded-3xl p-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 shadow-lg">
            <div className="rounded-[22px] bg-white">
              <div className="flex flex-col lg:flex-row gap-6 p-5 lg:p-8">
                <div className="relative lg:w-1/2">
                  <img
                    src="/img/pets/dog-sica.jpeg"
                    alt="Dog Šica"
                    className="w-full h-[280px] sm:h-[360px] lg:h-[420px] object-cover rounded-2xl"
                    onError={(e) => (e.currentTarget.src = "/img/pets/fallback.jpg")}
                  />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-300">
                    ⭐ Premium ljubimac
                  </span>
                </div>

                <div className="lg:w-1/2 flex flex-col justify-center">
                  <h3 className="text-3xl font-extrabold tracking-tight">
                    Šica — naš premium ljubimac
                  </h3>
                  <p className="mt-3 text-gray-700">
                    Posebno negovan i dresiran pas vrhunskog pedigrea. Ekskluzivna ponuda sa
                    prioritetnom isporukom i poklon paketom dobrodošlice.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      to="/pet/dog-sica"
                      className="px-5 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 text-white font-semibold shadow hover:opacity-95"
                    >
                      Pogledaj detalje
                    </Link>
                    <Link
                      to="/search?type=pas"
                      className="px-5 py-3 rounded-xl border border-yellow-400 text-yellow-800 hover:bg-yellow-50"
                    >
                      Još pasa
                    </Link>
                  </div>

                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-yellow-400/40"></div>
            <div className="pointer-events-none absolute -inset-1 rounded-3xl blur-2xl bg-gradient-to-r from-yellow-300/20 via-amber-400/10 to-yellow-300/20"></div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Istraži po kategorijama</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <CategoryCard to="/search?type=pas" label="Psi" emoji="🐶" />
          <CategoryCard to="/search?type=mačka" label="Mačke" emoji="🐱" />
          <CategoryCard to="/search?type=ptica" label="Ptice" emoji="🕊️" />
          <CategoryCard to="/search?type=riba" label="Ribice" emoji="🐠" />
          <CategoryCard to="/search?type=glodar" label="Glodari" emoji="🐹" />
          <CategoryCard to="/search?type=zec" label="Zečevi" emoji="🐰" />
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        <Feature
          title="Sigurna rezervacija"
          text="Jednim klikom rezerviši ljubimca. Plaćanje gotovinom ili karticom."
        />
        <Feature
          title="Recenzije kupaca"
          text="Prosečne ocene i komentari pomažu ti da izabereš najbolje."
        />
        <Feature
          title="Brza dostava"
          text="Dostava širom Srbije – praćenje statusa porudžbine u realnom vremenu."
        />
      </section>
      
    </div>
  );
}

function CategoryCard({ to, label, emoji }) {
  return (
    <Link
      to={to}
      className="bg-white border rounded-2xl p-4 hover:shadow transition flex flex-col items-center justify-center text-center"
    >
      <div className="text-3xl">{emoji}</div>
      <div className="mt-2 font-medium">{label}</div>
    </Link>
  );
}

function Feature({ title, text }) {
  return (
    <div className="bg-white border rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-xl">✨</span>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <p className="mt-2 text-gray-700 text-sm">{text}</p>
    </div>
  );
}