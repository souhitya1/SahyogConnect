
import { useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { useEffect, useState } from "react";
import api from "../api/axios";

function LabourDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [searchParams] = useSearchParams();

    const [loading, setloading] = useState(false);
    const [error, seterror] = useState("");
    const [labour, setlabour] = useState(null);
    const [reviews, setreviews] = useState([]);
    const [bookingloading, setbookingloading] = useState(false);
    const [bookingmsg, setbookingmsg] = useState("");

    const [scheduledAt, setscheduledAt] = useState(
        searchParams.get("scheduledAt") || ""
    );

    const [durationHours, setdurationHours] = useState(
        searchParams.get("durationHours") || "2"
    );

    const fetchdata = async () => {
        setloading(true);
        seterror("");

        try {
            const [labourres, reviewres] = await Promise.all([
                api.get(`/labour/${id}`),
                api.get(`/reviews/labour/${id}`)
            ]);

            setlabour(labourres.data);
            setreviews(reviewres.data);
        } catch (err) {
            seterror(
                err.response?.data?.error || "Failed to load labour"
            );
        } finally {
            setloading(false);
        }
    };

    useEffect(() => {
        fetchdata();
    }, [id]);

    const handlebooking = async (e) => {
        e.preventDefault();
        setbookingmsg("");

        if (!user) {
            setbookingmsg("Please login first");
            return;
        }

        if (!scheduledAt) {
            setbookingmsg("Please select a booking date and time.");
            return;
        }

        const bookingDate = new Date(scheduledAt);

        if (
            Number.isNaN(bookingDate.getTime()) ||
            bookingDate <= new Date()
        ) {
            setbookingmsg("Please select a future date and time.");
            return;
        }

        setbookingloading(true);

        try {
            const bookingData = {
                labourId: id,
                category: labour.category,
                scheduledAt: bookingDate.toISOString(),
                durationHours: Number(durationHours)
            };

            await api.post("/bookings", bookingData);

            setbookingmsg("Booking requested successfully!");
            setscheduledAt("");
            setdurationHours("2");
        } catch (err) {
            setbookingmsg(
                err.response?.data?.error ||
                err.response?.data?.errors?.join(", ") ||
                "Booking failed"
            );
        } finally {
            setbookingloading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f3faf8] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[#bce7df] border-t-[#078f8b] rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">
                        Loading labourer details...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#f3faf8] flex items-center justify-center px-4">
                <div className="bg-white border border-red-100 rounded-2xl p-8 text-center max-w-md w-full shadow-sm">
                    <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-7 h-7"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v4m0 4h.01M10.3 3.86L1.82 18a2 2 0 001.7 3h16.96a2 2 0 001.7-3L13.7 3.86a2 2 0 00-3.4 0z"
                            />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">
                        Unable to load profile
                    </h2>
                    <p className="text-sm text-red-600">{error}</p>
                    <button
                        onClick={fetchdata}
                        className="mt-5 px-6 py-2.5 bg-[#078f8b] hover:bg-[#067a77] text-white rounded-xl font-semibold transition"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    if (!labour) return null;

    return (
        <div className="min-h-screen bg-[#f3faf8] py-8 sm:py-12 px-4">
            <div className="max-w-6xl mx-auto">

                {/* Page heading */}
                <div className="mb-8">
                    <p className="text-sm font-semibold text-[#078f8b] mb-2">
                        SAHYOGCONNECT / WORKER PROFILE
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                        Worker Profile
                    </h1>
                    <p className="text-slate-500 mt-2">
                        Get to know your service professional before booking.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Left section */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Profile card */}
                        <div className="bg-white border border-[#e1efeb] rounded-3xl overflow-hidden shadow-sm">

                            <div className="h-32 sm:h-40 bg-gradient-to-r from-[#d6f3ec] via-[#c3eee5] to-[#e9f8f4] relative">
                                <div className="absolute inset-0 opacity-30">
                                    <div className="absolute w-40 h-40 rounded-full border border-[#078f8b] top-[-60px] right-16"></div>
                                    <div className="absolute w-28 h-28 rounded-full border border-[#078f8b] bottom-[-50px] right-44"></div>
                                </div>
                            </div>

                            <div className="px-6 sm:px-8 pb-7">
                                <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-16 relative">

                                    <img
                                        src={labour.photoUrl || "/default-profile.png"}
                                        alt={labour.userId?.name || "Labourer"}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "/default-profile.png";
                                        }}
                                        className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                                    />

                                    <div className="flex-1 sm:pb-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-2xl font-bold text-slate-900">
                                                {labour.userId?.name || "N/A"}
                                            </h2>

                                            {labour.isVerified && (
                                                <span className="inline-flex items-center gap-1 bg-[#e5f7f2] text-[#078f8b] px-3 py-1 rounded-full text-xs font-bold">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 1.5l2.4 1.3 2.7.2 1.1 2.5 2.1 1.7-.5 2.7.5 2.7-2.1 1.7-1.1 2.5-2.7.2L10 18.5l-2.4-1.3-2.7-.2-1.1-2.5-2.1-1.7.5-2.7-.5-2.7 2.1-1.7 1.1-2.5 2.7-.2L10 1.5zm3.2 6.3a.75.75 0 00-1.1-1l-2.9 3.2-1.3-1.3a.75.75 0 00-1.1 1.1l1.9 1.9a.75.75 0 001.1 0l3.4-3.9z" clipRule="evenodd" />
                                                    </svg>
                                                    Verified
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-[#078f8b] font-semibold capitalize mt-1">
                                            {labour.category}
                                        </p>
                                    </div>

                                    <div className="sm:pb-2">
                                        <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
                                            labour.availability
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-600"
                                        }`}>
                                            <span className={`w-2 h-2 rounded-full ${
                                                labour.availability ? "bg-green-500" : "bg-red-500"
                                            }`}></span>
                                            {labour.availability ? "Available" : "Not available"}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-100">

                                    <div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                                            Hourly rate
                                        </p>
                                        <p className="text-xl font-bold text-slate-900 mt-1">
                                            ₹{labour.hourlyRate}
                                            <span className="text-sm text-slate-400 font-medium">/hr</span>
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                                            Rating
                                        </p>
                                        <p className="text-xl font-bold text-slate-900 mt-1">
                                            <span className="text-amber-400">★</span>{" "}
                                            {labour.avgRating
                                                ? labour.avgRating.toFixed(1)
                                                : "New"}
                                            <span className="text-sm text-slate-400 font-medium"> / 5</span>
                                        </p>
                                    </div>

                                    <div className="col-span-2 sm:col-span-1">
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                                            Reviews
                                        </p>
                                        <p className="text-xl font-bold text-slate-900 mt-1">
                                            {labour.ratingCount || 0}
                                        </p>
                                    </div>

                                </div>
                            </div>
                        </div>

                        {/* About section */}
                        <div className="bg-white border border-[#e1efeb] rounded-3xl p-6 sm:p-8 shadow-sm">

                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-10 h-10 bg-[#e5f7f2] text-[#078f8b] rounded-xl flex items-center justify-center">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4 11.5-11.5z" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    About the worker
                                </h2>
                            </div>

                            <p className="text-slate-600 leading-7">
                                {labour.bio || "No biography has been added yet."}
                            </p>

                            <div className="mt-7">
                                <h3 className="font-bold text-slate-800 mb-3">
                                    Skills and expertise
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    {labour.skills?.length > 0 ? (
                                        labour.skills.map((skill, index) => (
                                            <span
                                                key={index}
                                                className="px-4 py-2 bg-[#effaf7] text-[#087f7b] rounded-xl text-sm font-semibold border border-[#d9f0e9]"
                                            >
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-400">
                                            No skills listed.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Reviews */}
                        <div className="bg-white border border-[#e1efeb] rounded-3xl p-6 sm:p-8 shadow-sm">

                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Customer reviews
                                    </h2>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Feedback from previous customers
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-2xl font-bold text-slate-900">
                                        {labour.avgRating
                                            ? labour.avgRating.toFixed(1)
                                            : "—"}
                                        <span className="text-amber-400 ml-1">★</span>
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        {reviews.length} reviews
                                    </p>
                                </div>
                            </div>

                            {reviews.length === 0 ? (
                                <div className="text-center py-10 bg-[#f7fbfa] rounded-2xl">
                                    <div className="text-3xl mb-3">☆</div>
                                    <p className="font-semibold text-slate-700">
                                        No reviews yet
                                    </p>
                                    <p className="text-sm text-slate-400 mt-1">
                                        Be the first to share your experience.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {reviews.map((review) => (
                                        <div
                                            key={review._id}
                                            className="py-5 first:pt-0 last:pb-0"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#e5f7f2] text-[#078f8b] flex items-center justify-center font-bold">
                                                        {(review.userId?.name || "A").charAt(0).toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-slate-800">
                                                            {review.userId?.name || "Anonymous"}
                                                        </p>
                                                        <p className="text-xs text-slate-400">
                                                            Customer
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-lg text-sm font-bold">
                                                    ★ {review.rating}/5
                                                </span>
                                            </div>

                                            {review.comment && (
                                                <p className="text-sm text-slate-600 leading-6 mt-3 pl-[52px]">
                                                    {review.comment}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Right booking section */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border border-[#dceee8] rounded-3xl p-6 sm:p-7 shadow-sm lg:sticky lg:top-8">

                            <div className="mb-6">
                                <span className="text-xs font-bold tracking-widest text-[#078f8b] uppercase">
                                    Get started
                                </span>
                                <h2 className="text-2xl font-bold text-slate-900 mt-2">
                                    Book this worker
                                </h2>
                                <p className="text-sm text-slate-500 mt-2 leading-6">
                                    Choose your preferred date and estimated work duration.
                                </p>
                            </div>

                            <div className="bg-[#effaf7] rounded-2xl p-4 mb-6">
                                <p className="text-xs text-slate-500 font-medium">
                                    Estimated hourly rate
                                </p>
                                <p className="text-2xl font-bold text-[#078f8b] mt-1">
                                    ₹{labour.hourlyRate}
                                    <span className="text-sm font-medium text-slate-500"> / hour</span>
                                </p>
                            </div>

                            <form
                                onSubmit={handlebooking}
                                className="space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Preferred date and time
                                    </label>

                                    <input
                                        type="datetime-local"
                                        value={scheduledAt.includes("Z")
                                            ? scheduledAt.slice(0, 16)
                                            : scheduledAt}
                                        onChange={(e) => setscheduledAt(e.target.value)}
                                        min={(() => {
                                            const now = new Date();
                                            now.setMinutes(
                                                now.getMinutes() - now.getTimezoneOffset()
                                            );
                                            return now.toISOString().slice(0, 16);
                                        })()}
                                        required
                                        className="w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Estimated duration
                                    </label>

                                    <select
                                        value={durationHours}
                                        onChange={(e) => setdurationHours(e.target.value)}
                                        className="w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                                            <option key={hour} value={hour}>
                                                {hour} {hour === 1 ? "Hour" : "Hours"}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm text-slate-500">
                                            Estimated total
                                        </span>
                                        <span className="text-xl font-bold text-slate-900">
                                            ₹{Number(labour.hourlyRate || 0) * Number(durationHours)}
                                        </span>
                                    </div>

                                    <p className="text-xs text-slate-400 mb-4">
                                        Final charges may vary depending on the actual work.
                                    </p>

                                    <button
                                        type="submit"
                                        disabled={bookingloading || !labour.availability}
                                        className="w-full bg-[#078f8b] hover:bg-[#067a77] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-[#078f8b]/20 hover:shadow-lg"
                                    >
                                        {bookingloading
                                            ? "Requesting booking..."
                                            : !labour.availability
                                                ? "Currently unavailable"
                                                : "Request booking →"}
                                    </button>
                                </div>
                            </form>

                            {bookingmsg && (
                                <div className={`mt-5 p-4 rounded-xl text-sm font-medium ${
                                    bookingmsg === "Booking requested successfully!"
                                        ? "bg-green-50 text-green-700 border border-green-100"
                                        : "bg-amber-50 text-amber-700 border border-amber-100"
                                }`}>
                                    {bookingmsg}
                                </div>
                            )}

                            <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                                </svg>
                                Safe and secure booking
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default LabourDetail;
