import { useState } from "react";
import api from "../api/axios";
import { useCallback } from "react";
import { useEffect } from "react";
import { useAuth } from "../context/Authcontext";

function Labourdashboard(){
    const {user} = useAuth();
    const [loading,setloading] = useState(true);
    const [error,seterror] = useState("");
    const [bookings,setbookings] = useState([]);
    const [updatingId,setupdatingId] = useState("");
    const [message,setmessage] = useState("");
    const [cancel,setcancel] = useState(null);

    const fetchbooking = useCallback(async()=>{
      setloading(true);
      seterror("");
      try{
        const response = await api.get(`/bookings/labourer/my`)
        setbookings(response.data);
      }catch(err){
        seterror(err.response?.data?.error || "Failed to fetch labour data");
      }finally{
        setloading(false)
      }
    },[]);
    useEffect(()=>{
        if(user){
            fetchbooking();
        }else{
            setloading(false);
        }
    },[user,fetchbooking])
    const handlebooking = async(bookingId,action)=>{
      const actions = {
        accept : "accept",
        reject: "reject",
        on_the_way: "start travelling",
        arrived: "mark yourself as arrived",
        work_started: "start work",
        complete: "mark this booking as completed"
      }
      if(!window.confirm(`Are you sure you want to ${actions[action]} this booking`)){
        return
      }
      try{
        setupdatingId(bookingId);
        seterror("");
        setmessage("");
        if(action == "accept" || action == "reject"){
          await api.patch(`/bookings/${bookingId}/${action}`)
        }else{
          const status = action === "complete" ? "completed" : action;

            await api.patch(`/bookings/${bookingId}/progress`, {
                status
            });
        }
        const successmessage = {
            accept: "Booking accepted",
            reject: "Booking rejected",
            on_the_way: "You are on the way",
            arrived: "Arrival marked successfully",
            work_started: "Work started",
            complete: "Booking completed"
        }
        setmessage(successmessage[action]);
        await fetchbooking();
      }catch(err){
        seterror(
        err.response?.data?.error || "Failed to update booking"
      );
    }finally{
        setupdatingId("");
    }
    }

    const statusStyles = {
        pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
        accepted: "bg-green-50 text-green-700 ring-1 ring-green-200",
        rejected: "bg-red-50 text-red-700 ring-1 ring-red-200",
        on_the_way: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
        arrived: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
        work_started: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
        completed: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
        cancelled: "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
    };
    const getStatusClass = (status) =>
        `inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyles[status?.toLowerCase()] || "bg-slate-100 text-slate-700 ring-1 ring-slate-200"}`;

  if(loading){
    return (
      <main className="max-w-5xl mx-auto px-5 py-16 text-center text-slate-500">
        Loading dashboard...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center max-w-md w-full">
          <h1 className="text-xl font-bold text-slate-900 mb-2">Labourer Dashboard</h1>
          <p className="text-slate-500">Please log in to continue.</p>
        </div>
      </main>
    );
  }
  if(user.verificationStatus != "approved" ||
    user.isVerified != true
  ){
    const isRejected = user.verificationStatus == "rejected"
    return(
      <main className="min-h-screen bg-slate-50">
        <div className="max-w-3xl mx-auto px-5 py-14">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Labourer Dashboard</h1>
            <p className="text-slate-500 mb-6">Welcome, {user.name || "Labourer"}</p>

            {user.verificationStatus === "pending" && (
                <div className="bg-white border border-amber-200 rounded-2xl shadow-sm p-6 mb-5">
                    <h3 className="font-bold text-amber-800 mb-1.5">Verification Pending</h3>
                    <p className="text-amber-700 text-sm leading-relaxed">
                        Your verification is pending admin review.
                        You will be able to manage bookings after approval.
                    </p>
                </div>
            )}

            {isRejected && (
                <div className="bg-white border border-red-200 rounded-2xl shadow-sm p-6 mb-5">
                    <h3 className="font-bold text-red-800 mb-1.5">Verification Rejected</h3>
                    <p className="text-red-700 text-sm leading-relaxed">
                        {user.verificationNote ||
                            "Your application was rejected. Please contact support for assistance."}
                    </p>
                </div>
            )}

            {!user.verificationStatus && (
                <div className="bg-white border border-amber-200 rounded-2xl shadow-sm p-6 mb-5">
                    <h3 className="font-bold text-amber-800 mb-1.5">Verification Required</h3>
                    <p className="text-amber-700 text-sm leading-relaxed">
                        Please complete your verification application
                        before accessing labourer dashboard features.
                    </p>
                </div>
            )}

            <button
                onClick={fetchbooking}
                disabled={loading}
                className="px-5 py-2.5 border border-slate-300 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
                Refresh Status
            </button>
        </div>
      </main>
    );
}
  
  const pending = bookings.filter(
    (b)=>b.status == 'pending'
  ).length;
  const accepted = bookings.filter(
    (b)=>b.status == 'accepted'
  ).length;
  const completed = bookings.filter(
    (b)=>b.status == 'completed'
  ).length;
  const inProgress = bookings.filter(
    b => ["on_the_way", "arrived", "work_started"].includes(b.status)
).length;
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-5 py-10">
        <header className="flex justify-between items-start flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Labourer Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user.name || "Labourer"}</p>
          </div>

          <button
            onClick={fetchbooking}
            disabled={loading}
            className="px-4 py-2.5 border border-slate-300 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            ⟳ Refresh
          </button>
        </header>

        <section className="grid gap-4 mb-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
          <StatCard title="Pending" count={pending} accent="amber" />
          <StatCard title="Accepted" count={accepted} accent="green" />
          <StatCard title="In Progress" count={inProgress} accent="blue" />
          <StatCard title="Completed" count={completed} accent="indigo" />
        </section>

        {message && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-5">
            {message}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
            {error}
          </p>
        )}

        <h2 className="text-lg font-bold text-slate-900 mb-4">Booking Requests</h2>

        {bookings.length === 0 ? (
          <div className="text-center p-12 bg-white border border-dashed border-slate-300 rounded-2xl">
            <h3 className="font-bold text-slate-800 mb-1.5">No bookings yet</h3>
            <p className="text-slate-500 text-sm">Customer booking requests will appear here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
                  <h3 className="text-base font-bold text-slate-900 capitalize">
                    {booking.category || "Service Booking"}
                  </h3>

                  <span className={getStatusClass(booking.status)}>
                    {booking.status || "pending"}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-600 mb-1">
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700">Customer:</dt>
                    <dd>{booking.userId?.name || "N/A"}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700">Email:</dt>
                    <dd>{booking.userId?.email || "N/A"}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700">Phone:</dt>
                    <dd>{booking.userId?.phone || "N/A"}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700">Scheduled:</dt>
                    <dd>
                      {booking.scheduledAt
                        ? new Date(booking.scheduledAt).toLocaleString()
                        : "Not specified"}
                    </dd>
                  </div>
                </dl>

                {booking.status === "pending" && (
                  <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100">
                    <button
                      className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold border-0 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handlebooking(booking._id, "accept")
                      }
                    >
                      {updatingId === booking._id ? "Updating..." : "Accept"}
                    </button>

                    <button
                      className="px-5 py-2.5 bg-white hover:bg-red-50 text-red-600 text-sm font-semibold border border-red-200 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handlebooking(booking._id, "reject")
                      }
                    >
                      Reject
                    </button>
                  </div>
                )}

                {booking.status === "accepted" && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold border-0 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handlebooking(booking._id, "on_the_way")
                      }
                    >
                      Start Travelling
                    </button>
                  </div>
                )}
                {booking.status === "on_the_way" && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold border-0 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        disabled={updatingId === booking._id}
                        onClick={() => handlebooking(booking._id, "arrived")}
                    >
                        Mark as Arrived
                    </button>
                  </div>
                )}

                {booking.status === "arrived" && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                        className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold border-0 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        disabled={updatingId === booking._id}
                        onClick={() => handlebooking(booking._id, "work_started")}
                    >
                        Start Work
                    </button>
                  </div>
                )}

                {booking.status === "work_started" && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold border-0 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        disabled={updatingId === booking._id}
                        onClick={() => handlebooking(booking._id, "complete")}
                    >
                        Complete Work
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ title, count, accent = "slate" }) {
  const accentStyles = {
    amber: "bg-amber-50 text-amber-700",
    green: "bg-green-50 text-green-700",
    blue: "bg-blue-50 text-blue-700",
    indigo: "bg-indigo-50 text-indigo-700",
    slate: "bg-slate-50 text-slate-700",
  };
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{title}</p>
      <div className={`inline-flex items-center justify-center w-fit px-3 py-1 rounded-lg text-2xl font-bold ${accentStyles[accent]}`}>
        {count}
      </div>
    </div>
  );
}

export default Labourdashboard;