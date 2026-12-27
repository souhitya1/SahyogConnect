
import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ---------------- MAP ICONS ----------------

const labouricon = L.divIcon({
  className: "",
  html: `<div style="
    background:#0d9488;
    width:18px;
    height:18px;
    border:3px solid white;
    border-radius:50%;
    box-shadow:0 1px 6px #555;
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const usericon = L.divIcon({
  className: "",
  html: `<div style="
    background:#16a34a;
    width:18px;
    height:18px;
    border:3px solid white;
    border-radius:50%;
    box-shadow:0 1px 6px #555;
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MapUpdator({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, 14);
  }, [map, center]);

  return null;
}

function getLocalDateTime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

// ---------------- HOME COMPONENT ----------------

function Home() {
  const [category, setCategory] = useState("electrician");

  const [error, setError] = useState("");
  const [lng, setLng] = useState("88.36");
  const [lat, setLat] = useState("22.57");

  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const [userPosition, setUserPosition] = useState([
    22.57,
    88.36,
  ]);

  const [minRating, setMinRating] = useState("0");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  const [scheduledAt, setScheduledAt] = useState("");
  const [durationHours, setDurationHours] = useState("2");

  const [showFilters, setShowFilters] = useState(false);

  // ---------------- LOCATION ----------------

  const detectLocation = () => {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;

        setLat(latitude.toString());
        setLng(longitude.toString());

        setUserPosition([latitude, longitude]);
        setLocation("Current location detected");
      },
      () => {
        setError(
          "Could not get your location. Please allow location access."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // ---------------- SEARCH ----------------

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");

    const latitude = Number(lat);
    const longitude = Number(lng);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError("Please enter valid latitude and longitude.");
      return;
    }

    if (
      (minPrice !== "" &&
        (!Number.isFinite(Number(minPrice)) ||
          Number(minPrice) < 0)) ||
      (maxPrice !== "" &&
        (!Number.isFinite(Number(maxPrice)) ||
          Number(maxPrice) <= 0))
    ) {
      setError("Please enter valid price values.");
      return;
    }

    if (
      minPrice !== "" &&
      maxPrice !== "" &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setError("Minimum price cannot exceed maximum price.");
      return;
    }

    if (!scheduledAt) {
      setError("Please select a booking date and time.");
      return;
    }

    const bookingDate = new Date(scheduledAt);

    if (
      Number.isNaN(bookingDate.getTime()) ||
      bookingDate <= new Date()
    ) {
      setError("Please select a future booking date and time.");
      return;
    }

    setLoading(true);

    try {
      const params = {
        lat,
        lng,
        category,
        radius: 10000,
        minRating: Number(minRating),
        sortBy,
        scheduledAt: bookingDate.toISOString(),
        durationHours: Number(durationHours),
      };

      if (minPrice !== "") {
        params.minPrice = Number(minPrice);
      }

      if (maxPrice !== "") {
        params.maxPrice = Number(maxPrice);
      }

      const res = await api.get("/labour/search", {
        params,
      });

      setResults(res.data);
      setUserPosition([latitude, longitude]);
      setSearched(true);

      setTimeout(() => {
        document
          .getElementById("search-results")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to search for workers."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------- RESET FILTERS ----------------

  const resetFilters = () => {
    setMinRating("0");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("recommended");
  };

  // ---------------- SERVICES ----------------

  const services = [
    { name: "Electrician", icon: "⚡" },
    { name: "Plumber", icon: "🔧" },
    { name: "Carpenter", icon: "🪚" },
    { name: "Painter", icon: "🎨" },
    { name: "Mechanic", icon: "⚙️" },
    { name: "Cleaner", icon: "✨" },
    { name: "Other workers", icon: "👷" },
  ];

  const howItWorks = [
    {
      number: "01",
      icon: "⌕",
      title: "Search",
      description:
        "Choose a service and find professionals near your location.",
    },
    {
      number: "02",
      icon: "♙",
      title: "Compare",
      description:
        "View profiles, ratings, experience and hourly prices.",
    },
    {
      number: "03",
      icon: "▦",
      title: "Book",
      description:
        "Choose a convenient time and confirm your booking.",
    },
    {
      number: "04",
      icon: "✓",
      title: "Track and review",
      description:
        "Follow your booking progress and leave a review.",
    },
  ];

  const benefits = [
    {
      icon: "✓",
      title: "Verified professionals",
      description:
        "Worker verification helps you book with confidence.",
    },
    {
      icon: "☆",
      title: "Trusted reviews",
      description:
        "Make confident choices with feedback from local customers.",
    },
    {
      icon: "⌖",
      title: "Local and fast",
      description:
        "Discover skilled professionals working in your neighbourhood.",
    },
    {
      icon: "₹",
      title: "Fair pricing",
      description:
        "Compare transparent hourly rates before you book.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-800">

      {/* ---------------- HERO SECTION ---------------- */}

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-20">

        <div className="grid items-center gap-12 md:grid-cols-2">

          {/* LEFT CONTENT */}

          <div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700">
              <span>✓</span>
              Trusted local help, verified by people
            </div>

            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-5xl lg:text-6xl">
              Trusted Local Professionals,
              <span className="text-teal-600">
                {" "}Just a Booking Away.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-slate-500 md:text-lg">
              Reliable professionals. Stronger communities.
              Find the right person for the work you need done.
            </p>

            {/* SEARCH FORM */}

            <form
              onSubmit={handleSearch}
              className="mt-8 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-100"
            >

              <div className="grid gap-3 sm:grid-cols-2">

                <div className="flex flex-col gap-1 px-2">
                  <label className="text-xs font-semibold text-slate-500">
                    Service category
                  </label>

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg bg-transparent py-2 text-sm font-medium outline-none"
                  >
                    <option value="electrician">Electrician</option>
                    <option value="plumber">Plumber</option>
                    <option value="carpenter">Carpenter</option>
                    <option value="painter">Painter</option>
                    <option value="mechanic">Mechanic</option>
                    <option value="cleaner">Cleaner</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1 border-t border-slate-100 px-2 pt-3 sm:border-l sm:border-t-0 sm:pt-0 sm:pl-4">
                  <label className="text-xs font-semibold text-slate-500">
                    Location
                  </label>

                  <button
                    type="button"
                    onClick={detectLocation}
                    className="flex items-center gap-2 py-2 text-left text-sm font-medium text-slate-700 hover:text-teal-700"
                  >
                    <span className="text-teal-600">⌖</span>
                    {location || "Detect your location"}
                  </button>
                </div>

              </div>

              <div className="mt-3 border-t border-slate-100 pt-3">

                <div className="grid gap-3 sm:grid-cols-2">

                  <div className="flex flex-col gap-1 px-2">
                    <label className="text-xs font-semibold text-slate-500">
                      Preferred date and time
                    </label>

                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      min={getLocalDateTime()}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      required
                      className="w-full bg-transparent py-2 text-sm outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1 px-2">
                    <label className="text-xs font-semibold text-slate-500">
                      Estimated duration
                    </label>

                    <select
                      value={durationHours}
                      onChange={(e) => setDurationHours(e.target.value)}
                      className="w-full bg-transparent py-2 text-sm outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                        <option key={hour} value={hour}>
                          {hour} {hour === 1 ? "Hour" : "Hours"}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className="mt-3 px-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  {showFilters ? "− Hide filters" : "+ Advanced filters"}
                </button>

                {showFilters && (
                  <div className="mt-4 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Minimum rating
                      </label>

                      <select
                        value={minRating}
                        onChange={(e) => setMinRating(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      >
                        <option value="0">All ratings</option>
                        <option value="3">3+ Stars</option>
                        <option value="3.5">3.5+ Stars</option>
                        <option value="4">4+ Stars</option>
                        <option value="4.5">4.5+ Stars</option>
                        <option value="5">5 Stars</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Sort by
                      </label>

                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      >
                        <option value="recommended">Recommended</option>
                        <option value="rating">Highest rating</option>
                        <option value="price_low">Lowest price</option>
                        <option value="price_high">Highest price</option>
                        <option value="distance">Nearest first</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Minimum hourly price (₹)
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Minimum price"
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Maximum hourly price (₹)
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Maximum price"
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Latitude
                      </label>

                      <input
                        value={lat}
                        onChange={(e) => setLat(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">
                        Longitude
                      </label>

                      <input
                        value={lng}
                        onChange={(e) => setLng(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-left text-sm font-semibold text-slate-500 hover:text-teal-700"
                    >
                      Reset filters
                    </button>

                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Searching..." : "⌕ Find a Professional"}
                </button>

              </div>
            </form>

            {error && (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <p className="mt-4 text-sm text-slate-500">
              ✓ Verified local professionals, right in your neighbourhood.
            </p>

            <Link
              to="/signup"
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-teal-600 px-5 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
            >
              ♙ Become a Worker
            </Link>

          </div>

          {/* RIGHT HERO IMAGE */}

          <div className="relative">

            <div className="overflow-hidden rounded-3xl bg-teal-50 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000&auto=format&fit=crop&q=85"
                alt="Professional electrician working"
                className="h-[350px] w-full object-cover md:h-[480px]"
              />
            </div>

            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/30 bg-slate-900/70 p-4 text-white backdrop-blur-md">
              <p className="font-bold">
                ✓ Verified professionals
              </p>
              <p className="mt-1 text-sm text-slate-200">
                Local talent, trusted by your community.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ---------------- POPULAR SERVICES ---------------- */}

      <section className="border-y border-slate-100 py-14">

        <div className="mx-auto max-w-7xl px-5 md:px-8">

          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold text-teal-600">
                Find the right help
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                Popular Services
              </h2>
            </div>

            <Link
              to="/labour"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              View all services →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">

            {services.map((service) => (
              <button
                key={service.name}
                onClick={() => {
                  setCategory(service.name.toLowerCase());
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
                className="group flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-teal-300 hover:bg-teal-50 hover:shadow-md"
              >
                <span className="text-3xl transition group-hover:scale-110">
                  {service.icon}
                </span>

                <span className="text-center text-sm font-semibold text-slate-700">
                  {service.name}
                </span>
              </button>
            ))}

          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}

      <section className="bg-teal-50/70 py-16">

        <div className="mx-auto max-w-7xl px-5 md:px-8">

          <div className="mb-10">
            <p className="text-sm font-semibold text-teal-600">
              Simple. Safe. Reliable.
            </p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              How It Works
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {howItWorks.map((item) => (
              <div
                key={item.number}
                className="rounded-2xl border border-white bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                    {item.number}
                  </span>

                  <span className="text-2xl font-bold text-teal-600">
                    {item.icon}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ---------------- SEARCH RESULTS ---------------- */}

      {searched && (
        <section
          id="search-results"
          className="mx-auto max-w-7xl px-5 py-16 md:px-8"
        >

          <div className="mb-8">
            <p className="text-sm font-semibold text-teal-600">
              Your search results
            </p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              Professionals Near You
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Found {results.length} professional(s) within 10 km.
            </p>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
              <p className="text-4xl">⌕</p>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No professionals found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try another category, location or booking time.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-2">

              {/* WORKER CARDS */}

              <div className="space-y-4">

                {results.map((labourer) => (
                  <div
                    key={labourer._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                  >

                    <div className="flex flex-col justify-between gap-4 sm:flex-row">

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold capitalize text-slate-900">
                            {labourer.category}
                          </h3>

                          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                            ✓ Verified
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                          {labourer.bio}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                          <span>
                            ⭐ {labourer.avgRating?.toFixed(1) || "New"}
                          </span>

                          <span>
                            ₹{labourer.hourlyRate}/hr
                          </span>

                          <span>
                            {Number.isFinite(labourer.distance)
                              ? `${(labourer.distance / 1000).toFixed(1)} km`
                              : "Distance unavailable"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <Link
                          to={`/labour/${labourer._id}`}
                          className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700"
                        >
                          View Profile →
                        </Link>
                      </div>

                    </div>

                  </div>
                ))}

              </div>

              {/* MAP */}

              <div>
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    Nearby professionals map
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Green marker: Your location. Teal markers: Professionals.
                  </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <MapContainer
                    center={userPosition}
                    zoom={14}
                    style={{
                      height: "500px",
                      width: "100%",
                      zIndex: 0,
                    }}
                  >

                    <MapUpdator center={userPosition} />

                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={userPosition} icon={usericon}>
                      <Popup>Your search location</Popup>
                    </Marker>

                    <Circle
                      center={userPosition}
                      radius={10000}
                      pathOptions={{
                        color: "#0d9488",
                        fillColor: "#0d9488",
                        fillOpacity: 0.08,
                      }}
                    />

                    {results.map((labourer) => {
                      const coordinates =
                        labourer.location?.coordinates;

                      const labourPosition =
                        coordinates?.length === 2
                          ? [coordinates[1], coordinates[0]]
                          : labourer.lat != null &&
                            labourer.lng != null
                          ? [
                              Number(labourer.lat),
                              Number(labourer.lng),
                            ]
                          : null;

                      if (
                        !labourPosition ||
                        !labourPosition.every(Number.isFinite)
                      ) {
                        return null;
                      }

                      return (
                        <Marker
                          key={labourer._id}
                          position={labourPosition}
                          icon={labouricon}
                        >
                          <Popup>
                            <strong>{labourer.category}</strong>
                            <br />
                            {labourer.bio}
                            <br />
                            Rate: ₹{labourer.hourlyRate}/hr
                            <br />
                            Distance:{" "}
                            {Number.isFinite(labourer.distance)
                              ? `${(
                                  labourer.distance / 1000
                                ).toFixed(2)} km`
                              : "Unavailable"}
                            <br />

                            <Link
                              to={`/labour/${labourer._id}`}
                              className="font-semibold text-teal-700"
                            >
                              View Profile
                            </Link>
                          </Popup>
                        </Marker>
                      );
                    })}

                  </MapContainer>
                </div>
              </div>

            </div>
          )}

        </section>
      )}

      {/* ---------------- FEATURED PROFESSIONALS ---------------- */}

      {results.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">

          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold text-teal-600">
                Skilled and background-checked
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                Featured Professionals
              </h2>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {results.slice(0, 3).map((labourer) => (
              <div
                key={labourer._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >

                {labourer.photoUrl ? (
                  <img
                    src={labourer.photoUrl}
                    alt={labourer.category}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-teal-50 text-5xl">
                    👷
                  </div>
                )}

                <div className="p-5">

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold capitalize text-slate-900">
                      {labourer.category}
                    </h3>

                    <span className="text-sm font-semibold text-teal-700">
                      ⭐ {labourer.avgRating?.toFixed(1) || "New"}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                    {labourer.bio}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="font-bold text-teal-700">
                      ₹{labourer.hourlyRate}/hr
                    </span>

                    <Link
                      to={`/labour/${labourer._id}`}
                      className="rounded-lg border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                    >
                      View profile
                    </Link>
                  </div>

                </div>
              </div>
            ))}

          </div>
        </section>
      )}

      {/* ---------------- WHY CHOOSE SAHYOG ---------------- */}

      <section className="border-y border-slate-100 bg-white py-16">

        <div className="mx-auto max-w-7xl px-5 md:px-8">

          <div className="mb-10">
            <p className="text-sm font-semibold text-teal-600">
              A better way to book local help
            </p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              Why Choose SahyogConnect?
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

            {benefits.map((benefit) => (
              <div key={benefit.title} className="flex gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-2xl font-bold text-teal-600">
                  {benefit.icon}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {benefit.description}
                  </p>
                </div>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ---------------- TESTIMONIALS ---------------- */}

      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">

        <div className="mb-8">
          <p className="text-sm font-semibold text-teal-600">
            Customer experiences
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">

          {[
            {
              name: "Priya S.",
              review:
                "Great service! The electrician was on time and fixed the issue quickly. Highly recommended.",
            },
            {
              name: "Rajesh K.",
              review:
                "Very professional and courteous. The plumber solved the problem efficiently.",
            },
            {
              name: "Neha T.",
              review:
                "Excellent work and friendly behaviour. Will definitely book again.",
            },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >

              <div className="mb-4 text-lg tracking-widest text-teal-600">
                ★★★★★
              </div>

              <p className="text-sm leading-7 text-slate-600">
                "{item.review}"
              </p>

              <p className="mt-5 font-bold text-slate-900">
                {item.name}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                SahyogConnect customer
              </p>

            </div>
          ))}

        </div>
      </section>

      {/* ---------------- STATISTICS ---------------- */}

      <section className="bg-teal-50 py-12">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 text-center md:grid-cols-4 md:px-8">

          {[
            { value: "Local", label: "Community focused" },
            { value: "Verified", label: "Professional profiles" },
            { value: "4.8/5", label: "Sample rating display" },
            { value: "Reliable", label: "Booking experience" },
          ].map((item) => (
            <div key={item.label}>
              <h3 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
                {item.value}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                {item.label}
              </p>
            </div>
          ))}

        </div>
      </section>

    </div>
  );
}

export default Home;
