import { useParams } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { useEffect, useState } from "react";
import api from "../api/axios";

function LabourDetail(){
  const {id} = useParams();
  const {user} = useAuth();
  const [loading,setloading] = useState(false);
  const [booking,setbooking] = useState("");
  const [error,seterror] = useState("");
  const [labour,setlabour] = useState(null);
  const [reviews,setreviews] = useState([]);
  const [bookingloading,setbookingloading] = useState(false);
  const [bookingmsg,setbookingmsg] = useState("");
  const [ scheduledAt, setscheduledAt] = useState("");

  const fetchdata = async()=>{
  setloading(true);
  seterror("");
  try{
    const [labourres,reviewres] = await Promise.all([
      api.get(`/labour/${id}`),
      api.get(`/reviews/labour/${id}`)
    ])
   setlabour(labourres.data);
   setreviews(reviewres.data)
  }catch(err){
   seterror(err.response?.data?.error || "Failed to load labour");
  }finally{
    setloading(false)
  }
  }
  useEffect(()=>{
    fetchdata()
  },[id]);

  const handlebooking = async(e)=>{
    e.preventDefault();
    setbookingmsg("");
    if(!user){
      setbookingmsg("Please login first");
      return;
    }
    setbookingloading(true);
    try{
      await api.post("/bookings",{
        labourId: id,
        category: labour.category,
        scheduledAt,
      });
      setbookingmsg("Booking requested");
      setscheduledAt("");
    }catch(err){
    setbookingmsg(err.response?.data?.error || "Booking failed");
    }finally{
      setbookingloading(false)
    }

  }

  if (loading) return <p className="max-w-2xl mx-auto px-4 py-10 text-slate-600">Loading...</p>;
  if (error) return <p className="max-w-2xl mx-auto px-4 py-10 text-red-700">{error}</p>;
   if (!labour) return null;

  return(
    <div className="max-w-2xl mx-auto px-4 py-10">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex items-center gap-5">
    <img
        src={labour.photoUrl || "/default-profile.png"}
        alt={labour.userId?.name || "Labourer"}
        onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/default-profile.png";
        }}
        className="w-30 h-30 rounded-full object-cover border-4 border-slate-200"
    />
    <div>
        <h1 className="text-xl font-bold text-slate-900">{labour.userId?.name || "N/A"}</h1>
        <p className="text-sm text-slate-500 capitalize">{labour.category}</p>
    </div>
</div>

<p className="text-xs text-slate-400 mt-3">Photo URL: {labour.photoUrl || "No photo URL found"}</p>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mt-5 flex flex-col gap-2.5">
                <p><strong className="text-slate-700">Bio:</strong> <span className="text-slate-600">{labour.bio}</span></p>
                <p><strong className="text-slate-700">Rate:</strong> <span className="text-slate-900 font-semibold">₹{labour.hourlyRate}/hr</span></p>
                <p><strong className="text-slate-700">Skills:</strong> <span className="text-slate-600">{labour.skills?.join(", ") || "Not listed"}</span></p>
                <p>
                    <strong className="text-slate-700">Rating:</strong>{" "}
                    <span className="text-slate-600">
                        {labour.avgRating ? `${labour.avgRating.toFixed(1)} / 5` : "No ratings yet"}{" "}
                        ({labour.ratingCount} reviews)
                    </span>
                </p>
                <p>
                    <strong className="text-slate-700">Availability:</strong>{" "}
                    <span className={labour.availability ? "text-green-700 font-semibold" : "text-red-600 font-semibold"}>
                        {labour.availability ? "Available" : "Not available"}
                    </span>
                </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mt-5">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Book this laborer</h2>
                <form onSubmit={handlebooking} className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-slate-700">Preferred date/time</label>
                        <input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={(e) => setscheduledAt(e.target.value)}
                            required
                            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 max-w-xs"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={bookingloading}
                        className="self-start bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
                    >
                        {bookingloading ? "Booking..." : "Request Booking"}
                    </button>
                </form>
                {bookingmsg && <p className="text-sm text-slate-700 mt-3">{bookingmsg}</p>}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mt-5">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Reviews</h2>
                {reviews.length === 0 && <p className="text-sm text-slate-500">No reviews yet.</p>}
                {reviews.map((review) => (
                    <div
                        key={review._id}
                        className="border-b border-slate-100 last:border-0 py-3"
                    >
                        <p className="text-sm text-slate-800">
                            <strong>{review.userId?.name || "Anonymous"}</strong> — {review.rating} / 5
                        </p>
                        {review.comment && <p className="text-sm text-slate-600 mt-1">{review.comment}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
}
export default LabourDetail;