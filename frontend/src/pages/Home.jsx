import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Circle,
    useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const labouricon = L.divIcon({
    className: "",
    html: `<div style="
        background:#2563eb;
        width:18px;
        height:18px;
        border:3px solid white;
        border-radius:50%;
        box-shadow:0 1px 6px #555;
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
})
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
    iconAnchor: [12, 12]
})
function MapUpdator({center}){
    const map = useMap();
    useEffect(()=>{
        map.setView(center,14)
    },[map,center]);
    return null;
}
function getLocalDateTime() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
}

function Home(){
   const [catagory,setcatagory] = useState("electrician")
   const [error,seterror] = useState("");
   const [lng,setlng] = useState("88.36");
    const [lat,setlat] = useState("22.57");
   const [location,setlocation] = useState("");
   const [loading,setloading] = useState(false)
   const [results, setresults] = useState([]);
   const [searched,setsearched] = useState(false);
   const[userposition, setuserposition] = useState([
    22.57,
    88.36
   ])
   const [minRating, setMinRating] = useState("0");
   const [minPrice, setMinPrice] = useState("");
   const [maxPrice, setMaxPrice] = useState("");
   const [sortBy, setSortBy] = useState("recommended");
   const [scheduledAt, setScheduledAt] = useState("");
   const [durationHours, setDurationHours] = useState("2");
   const getBookingQuery = ()=>{
    const bookingDate = new Date(scheduledAt);
     return new URLSearchParams({
            scheduledAt: bookingDate.toISOString(),
            durationHours: String(durationHours)
        }).toString();
   }
   const detectLocation = () => {
        seterror("");
        if (!navigator.geolocation) {
            seterror("Geolocation is not supported by your browser");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                    const latitude = pos.coords.latitude;
                    const longitude = pos.coords.longitude;
                    setlat(latitude.toString());
                    setlng(longitude.toString());
                    setuserposition([latitude,longitude]);
            },
            () => {
                seterror("Could not get your location. Please allow location access.");
            },
            {
                enableHighAccuracy: true,
                timeout: 10000
            }
        );
    };
    const handlesearch = async(e)=>{
       e.preventDefault();
       seterror("");
       const latitude = Number(lat);
       const longitude = Number(lng);
       if(
          !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
       ){
         seterror("Please enter valid latitude and longitude.");
            return;
       }
       if (
    (minPrice !== "" && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
    (maxPrice !== "" && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) <= 0))
) {
    seterror("Please enter valid price values.");
    return;
}

if(minPrice != "" && maxPrice != "" && Number(minPrice) > Number(maxPrice)){
    seterror("Minimum price cannot exceed maximum price.");
    return;
}
if (!scheduledAt) {
            seterror("Please select a booking date and time.");
            return;
        }
        const bookingDate = new Date(scheduledAt);
          if(
            Number.isNaN(bookingDate.getTime()) ||
            bookingDate <= new Date()
        ) {
            seterror("Please select a future booking date and time.");
            return;
        }
       setloading(true);
       try{
         const params= {
            lat,
            lng,
            category: catagory,
            radius: 10000,
            minRating: Number(minRating),
            sortBy,
            scheduledAt: bookingDate.toISOString(),
            durationHours: Number(durationHours)
         }
         if(minPrice != ""){
            params.minPrice = Number(minPrice);
         }
         if(maxPrice != ""){
            params.maxPrice = Number(maxPrice)
         }
         const res = await api.get("/labour/search",{params})
         setresults(res.data)
         setuserposition([latitude,longitude]);
         setsearched(true);
       }catch(err){
        seterror(err.response?.data?.error || "Search failed");
       }finally{
        setloading(false);
       }
    }

    return(
    <div className="max-w-5xl mx-auto px-4 py-10">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Find a Laborer Near You</h1>

            <form onSubmit={handlesearch} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col gap-4 mb-6">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Category</label>
                    <select
                        value={catagory}
                        onChange={(e) =>  setcatagory(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 max-w-xs"
                    >
                        <option value="electrician">Electrician</option>
                        <option value="plumber">Plumber</option>
                        <option value="carpenter">Carpenter</option>
                        <option value="painter">Painter</option>
                    </select>
                </div>
                
<div className="border-t border-slate-200 pt-4">
    <h2 className="font-semibold text-slate-800 mb-3">
        Filters & Sorting
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700">
                Minimum Rating
            </label>

            <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            >
                <option value="0">All Ratings</option>
                <option value="3">3+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="5">5 Stars</option>
            </select>
        </div>

        
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700">
                Sort By
            </label>

            <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rating</option>
                <option value="price_low">Lowest Price</option>
                <option value="price_high">Highest Price</option>
                <option value="distance">Nearest First</option>
            </select>
        </div>

        
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700">
                Minimum Hourly Price (₹)
            </label>

            <input
                type="number"
                min="0"
                placeholder="e.g. 100"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
        </div>

        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700">
                Maximum Hourly Price (₹)
            </label>

            <input
                type="number"
                min="1"
                placeholder="e.g. 500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold text-slate-700">
            Booking Date & Time
        </label>

        <input
            type="datetime-local"
            value={scheduledAt}
            min={getLocalDateTime()}
            onChange={(e) => setScheduledAt(e.target.value)}
            required
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
        />
    </div>

    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold text-slate-700">
            Estimated Duration
        </label>

        <select
            value={durationHours}
            onChange={(e) => setDurationHours(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
        >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                <option key={hour} value={hour}>
                    {hour} {hour === 1 ? "Hour" : "Hours"}
                </option>
            ))}
        </select>
    </div>

</div>

    </div>
</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-slate-700">Longitude</label>
                        <input
                            value={lng}
                            onChange={(e) => setlng(e.target.value)}
                            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-slate-700">Latitude</label>
                        <input
                            value={lat}
                            onChange={(e) => setlat(e.target.value)}
                            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-1">
                    <button
                        type="button"
                        onClick={detectLocation}
                        className="text-sm font-semibold text-blue-600 border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors"
                    >
                        Use my real location instead
                    </button>
                   <button
    type="button"
    onClick={() => {
        setMinRating("0");
        setMinPrice("");
        setMaxPrice("");
        setSortBy("recommended");
    }}
    className="text-sm font-semibold text-slate-600 border border-slate-300 rounded-lg px-5 py-2 hover:bg-slate-50"
>
    Reset Filters
</button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2 rounded-lg transition-colors"
                    >
                        {loading ? "Searching..." : "Search"}
                    </button>
                </div>
            </form>

            {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">
                    {error}
                </p>
            )}
            {searched &&(
                 <p className="text-sm text-slate-600 mb-4">
                    Found <span className="font-semibold text-slate-900">{results.length}</span> labourer(s) within 10 km.
                    Click on labourer marker to see distance from you
                </p>
            )}

            <div className="mb-8">
               <h2 className="text-lg font-bold text-slate-900 mb-3">Nearby labourers map</h2>
               <MapContainer
               center={userposition}
               zoom={14}
                style={{
                        height: "420px",
                        width: "100%",
                        borderRadius: "12px",
                        zIndex: 0
                    }}
               >
                <MapUpdator center={userposition}/>
                 <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={userposition} icon={usericon}>
                        <Popup>Your Search location</Popup>
                    </Marker>
                    <Circle
                    center={userposition}
                    radius={10000}
                    pathOptions={{
                            color: "#16a34a",
                            fillColor: "#16a34a",
                            fillOpacity: 0.08
                        }}
                    />
                    {results.map((labourer)=>{
                        const coordinates = labourer.location?.coordinates;
                          const labourPosition =
                            coordinates?.length === 2
                                ? [coordinates[1], coordinates[0]]
                                : labourer.lat != null &&
                                  labourer.lng != null
                                ? [
                                      Number(labourer.lat),
                                      Number(labourer.lng)
                                  ]
                                : null;

                        if (
                            !labourPosition ||
                            !labourPosition.every(Number.isFinite)
                        ) {
                            return null;
                        }
                        return(
                            <Marker
                             key={labourer._id}
                                position={labourPosition}
                                icon={labouricon}
                            >
                                <Popup>
                                    <strong>
                                        {labourer.category}
                                    </strong>
                                    <br/>
                                    <br />
                                    {labourer.bio}
                                    <br />
                                    Rate: ₹{labourer.hourlyRate}/hr
                                    <br />
                                    <strong>Distance from you</strong>
                                    {" "}
                                    {Number.isFinite(labourer.distance)
                                    ? labourer.distance>=1000
                                     ? `${(labourer.distance/1000).toFixed(2)} km`
                                    : `${Math.round(labourer.distance)} metres`
                                : "Unavailable"}
                                    <br />
                                    <Link to={`/labour/${labourer._id}`} className="text-blue-600 font-medium">
                                        View Profile
                                    </Link>
                                </Popup>
                            </Marker>
                        )
                    })}
               </MapContainer>
                <p className="text-sm text-slate-600 mt-3">
                    <span className="text-green-600">●</span> Your
                    location{" "}
                    <span className="text-blue-600">●</span> Labourer
                    location
                </p>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {results.map((labourer) => (
                    <div
                        key={labourer._id}
                        className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex flex-col gap-1.5"
                    >
                        <h3 className="text-base font-bold text-slate-900 capitalize">{labourer.category}</h3>
                        <p className="text-sm text-slate-600">{labourer.bio}</p>
                        <p className="text-sm text-slate-700">
                            Rate: <span className="font-semibold">₹{labourer.hourlyRate}/hr</span>
                        </p>
                        <p className="text-sm text-slate-700">
                            Rating: {labourer.avgRating?.toFixed(1) || "No ratings yet"} (
                            {labourer.ratingCount} reviews)
                        </p>
                        <p className="text-sm text-slate-700">
                            Distance: {(labourer.distance / 1000).toFixed(1)} km
                        </p>
                        <Link
                            to={`/labour/${labourer._id}`}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 mt-1"
                        >
                            View Profile →
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Home;