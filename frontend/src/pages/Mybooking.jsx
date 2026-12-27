
import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../context/Authcontext";

function Mybooking() {
    const { user } = useAuth();

    const [error, seterror] = useState("");
    const [bookings, setbookings] = useState([]);
    const [loading, setloading] = useState(true);
    const [reviews, setreviews] = useState([]);
    const [reviewforms, setreviewforms] = useState({});
    const [reviewloading, setreviewloading] = useState({});

    const fetchbooking = useCallback(async () => {
        if (!user) {
            setloading(false);
            return;
        }

        try {
            seterror("");
            setloading(true);

            const response = await api.get("/bookings/my");
            setbookings(response.data);
        } catch (err) {
            seterror(
                err.response?.data?.error || "Failed to load bookings"
            );
        } finally {
            setloading(false);
        }
    }, [user]);

    const fetchreviews = useCallback(async () => {
        if (!user) return;

        try {
            const response = await api.get("/reviews/my");
            setreviews(response.data);
        } catch (err) {
            console.error("Error fetching reviews:", err);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            fetchbooking();
            fetchreviews();
        } else {
            setloading(false);
        }
    }, [user, fetchbooking, fetchreviews]);

    const submitreviews = async (bookingId) => {
        const form = reviewforms[bookingId];

        if (!form || !form.rating) {
            alert("Please select a rating first.");
            return;
        }

        try {
            setreviewloading((prev) => ({
                ...prev,
                [bookingId]: true
            }));

            await api.post("/reviews", {
                bookingId,
                rating: Number(form.rating),
                comment: form.comment || ""
            });

            alert("Review added successfully!");

            await fetchreviews();
            await fetchbooking();

            setreviewforms((prev) => ({
                ...prev,
                [bookingId]: { rating: "", comment: "" }
            }));

        } catch (err) {
            alert(
                err.response?.data?.error ||
                "Failed to submit review."
            );
        } finally {
            setreviewloading((prev) => ({
                ...prev,
                [bookingId]: false
            }));
        }
    };

    const cancelbooking = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        try {
            seterror("");

            await api.patch(`/bookings/${bookingId}/cancel`);

            await fetchbooking();
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                "Failed to cancel booking"
            );
        }
    };

    const statusStyles = {
        pending: "bg-amber-50 text-amber-700 border-amber-200",
        accepted: "bg-green-50 text-green-700 border-green-200",
        rejected: "bg-red-50 text-red-700 border-red-200",
        on_the_way: "bg-blue-50 text-blue-700 border-blue-200",
        arrived: "bg-violet-50 text-violet-700 border-violet-200",
        work_started: "bg-cyan-50 text-cyan-700 border-cyan-200",
        completed: "bg-[#e5f7f2] text-[#078f8b] border-[#c6ebe0]",
        cancelled: "bg-slate-100 text-slate-600 border-slate-200"
    };

    const getStatusClass = (status) => {
        return `inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${
            statusStyles[status?.toLowerCase()] ||
            "bg-slate-100 text-slate-700 border-slate-200"
        }`;
    };

    const formatStatus = (status) => {
        return status?.replaceAll("_", " ") || "Pending";
    };

    const hasReview = (bookingId) => {
        return reviews.some(
            (review) =>
                review.bookingId === bookingId ||
                review.bookingId?._id === bookingId
        );
    };

    const pending = bookings.filter(
        (b) => b.status === "pending"
    ).length;

    const active = bookings.filter(
        (b) =>
            ["accepted", "on_the_way", "arrived", "work_started"].includes(
                b.status
            )
    ).length;

    const completed = bookings.filter(
        (b) => b.status === "completed"
    ).length;

    const cancelled = bookings.filter(
        (b) => ["cancelled", "rejected"].includes(b.status)
    ).length;

    if (loading) {
        return (
            <main className="min-h-screen bg-[#f3faf8] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-11 h-11 border-4 border-[#c8eee5] border-t-[#078f8b] rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">
                        Loading your bookings...
                    </p>
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="min-h-screen bg-[#f3faf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl border border-[#e1efeb] shadow-sm p-10 text-center max-w-md w-full">
                    <div className="w-16 h-16 bg-[#e5f7f2] text-[#078f8b] rounded-2xl flex items-center justify-center mx-auto mb-5 text-2xl">
                        <span>▤</span>
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 mb-2">
                        My Bookings
                    </h1>

                    <p className="text-slate-500">
                        Please log in to view your bookings.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#f3faf8] py-8 sm:py-12 px-4">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-9">
                    <div>
                        <p className="text-sm font-bold tracking-widest text-[#078f8b] mb-2">
                            SAHYOGCONNECT / MY BOOKINGS
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                            My Bookings
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Track your services, manage bookings and share your experience.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            fetchbooking();
                            fetchreviews();
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-[#dceee8] hover:border-[#078f8b] text-slate-700 rounded-xl text-sm font-semibold shadow-sm transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M20 7v5h-5M4 17v-5h5m11-2a8 8 0 00-14.5-3M4 14a8 8 0 0014.5 3" />
                        </svg>
                        Refresh
                    </button>
                </header>

                {/* Statistics */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-9">
                    <StatCard
                        title="Total Bookings"
                        count={bookings.length}
                        icon="total"
                        accent="teal"
                    />

                    <StatCard
                        title="Pending"
                        count={pending}
                        icon="pending"
                        accent="amber"
                    />

                    <StatCard
                        title="Active"
                        count={active}
                        icon="active"
                        accent="blue"
                    />

                    <StatCard
                        title="Completed"
                        count={completed}
                        icon="completed"
                        accent="green"
                    />
                </section>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 mb-6 text-sm font-medium">
                        {error}
                    </div>
                )}

                {/* Booking list */}
                <section>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                Your Service Bookings
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                All your service requests in one place.
                            </p>
                        </div>

                        <span className="px-4 py-2 rounded-xl bg-[#e5f7f2] text-[#078f8b] text-sm font-bold w-fit">
                            {bookings.length} Bookings
                        </span>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="bg-white border border-dashed border-[#c8e8df] rounded-3xl p-12 text-center">
                            <div className="w-16 h-16 bg-[#effaf7] text-[#078f8b] rounded-2xl flex items-center justify-center mx-auto mb-5">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
                                </svg>
                            </div>

                            <h3 className="text-xl font-bold text-slate-800 mb-2">
                                No bookings yet
                            </h3>

                            <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                You haven't booked any services yet. Find a worker and request your first service.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {bookings.map((booking) => (
                                <article
                                    key={booking._id}
                                    className="bg-white border border-[#e1efeb] rounded-3xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                >
                                    {/* Card header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 sm:p-6 border-b border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-2xl bg-[#e5f7f2] text-[#078f8b] flex items-center justify-center">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-6-6h12M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                                </svg>
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 capitalize">
                                                    {booking.category || "Service Booking"}
                                                </h3>

                                                <p className="text-xs text-slate-400 mt-1">
                                                    Booking ID: {booking._id.slice(-8)}
                                                </p>
                                            </div>
                                        </div>

                                        <span className={getStatusClass(booking.status)}>
                                            <span className="w-2 h-2 rounded-full bg-current"></span>
                                            {formatStatus(booking.status)}
                                        </span>
                                    </div>

                                    {/* Booking details */}
                                    <div className="p-5 sm:p-6">
                                        <h4 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-4">
                                            Service provider details
                                        </h4>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <InfoItem
                                                label="Worker name"
                                                value={
                                                    booking.labourId?.userId?.name || "N/A"
                                                }
                                                icon="user"
                                            />

                                            <InfoItem
                                                label="Service category"
                                                value={booking.category || "N/A"}
                                                icon="service"
                                            />

                                            <InfoItem
                                                label="Scheduled date"
                                                value={
                                                    booking.scheduledAt
                                                        ? new Date(booking.scheduledAt).toLocaleString()
                                                        : "Not specified"
                                                }
                                                icon="calendar"
                                            />

                                            <InfoItem
                                                label="Booking status"
                                                value={formatStatus(booking.status)}
                                                icon="status"
                                            />
                                        </div>

                                        {/* Status progress */}
                                        <div className="mt-6 p-4 bg-[#f7fbfa] rounded-2xl">
                                            <p className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-3">
                                                Booking progress
                                            </p>

                                            <div className="flex items-center gap-2 flex-wrap">
                                                {[
                                                    "pending",
                                                    "accepted",
                                                    "on_the_way",
                                                    "arrived",
                                                    "work_started",
                                                    "completed"
                                                ].map((status, index) => {
                                                    const sequence = [
                                                        "pending",
                                                        "accepted",
                                                        "on_the_way",
                                                        "arrived",
                                                        "work_started",
                                                        "completed"
                                                    ];

                                                    const currentIndex = sequence.indexOf(booking.status);

                                                    const isReached =
                                                        currentIndex !== -1 &&
                                                        index <= currentIndex;

                                                    const isRejectedOrCancelled =
                                                        ["rejected", "cancelled"].includes(booking.status);

                                                    return (
                                                        <div
                                                            key={status}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <div
                                                                title={formatStatus(status)}
                                                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                                                    isRejectedOrCancelled
                                                                        ? "bg-slate-200 text-slate-500"
                                                                        : isReached
                                                                            ? "bg-[#078f8b] text-white"
                                                                            : "bg-slate-200 text-slate-500"
                                                                }`}
                                                            >
                                                                {isReached ? "✓" : index + 1}
                                                            </div>

                                                            {index !== 5 && (
                                                                <div className={`w-3 sm:w-5 h-0.5 ${
                                                                    isReached && index < currentIndex
                                                                        ? "bg-[#078f8b]"
                                                                        : "bg-slate-200"
                                                                }`}></div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <p className="text-xs text-slate-500 mt-3 capitalize">
                                                {booking.status === "rejected"
                                                    ? "This booking was rejected."
                                                    : booking.status === "cancelled"
                                                        ? "This booking was cancelled."
                                                        : `Current stage: ${formatStatus(booking.status)}`}
                                            </p>
                                        </div>

                                        {/* Cancel booking */}
                                        {booking.status === "pending" && (
                                            <div className="mt-5 pt-5 border-t border-slate-100">
                                                <button
                                                    onClick={() => cancelbooking(booking._id)}
                                                    className="px-5 py-2.5 text-sm font-bold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition"
                                                >
                                                    Cancel Booking
                                                </button>
                                            </div>
                                        )}

                                        {/* Review section */}
                                        {booking.status === "completed" && (
                                            <div className="mt-5 pt-5 border-t border-slate-100">
                                                {hasReview(booking._id) ? (
                                                    <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-xl">
                                                            ✓
                                                        </div>

                                                        <div>
                                                            <p className="font-bold text-green-800">
                                                                Review submitted
                                                            </p>

                                                            <p className="text-xs text-green-700 mt-1">
                                                                Thank you for sharing your experience!
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="bg-[#f7fbfa] rounded-2xl p-5">
                                                        <h4 className="text-lg font-bold text-slate-900">
                                                            Rate your experience
                                                        </h4>

                                                        <p className="text-sm text-slate-500 mt-1">
                                                            How was your experience with this worker?
                                                        </p>

                                                        {/* Star rating */}
                                                        <div className="flex gap-2 my-4">
                                                            {[1, 2, 3, 4, 5].map((star) => (
                                                                <button
                                                                    key={star}
                                                                    type="button"
                                                                    aria-label={`Rate ${star} out of 5`}
                                                                    onClick={() =>
                                                                        setreviewforms((prev) => ({
                                                                            ...prev,
                                                                            [booking._id]: {
                                                                                ...prev[booking._id],
                                                                                rating: star
                                                                            }
                                                                        }))
                                                                    }
                                                                    className={`text-3xl transition-transform hover:scale-110 ${
                                                                        star <= (reviewforms[booking._id]?.rating || 0)
                                                                            ? "text-amber-400"
                                                                            : "text-slate-300"
                                                                    }`}
                                                                >
                                                                    ★
                                                                </button>
                                                            ))}
                                                        </div>

                                                        <textarea
                                                            placeholder="Share your experience (optional)"
                                                            value={
                                                                reviewforms[booking._id]?.comment || ""
                                                            }
                                                            onChange={(e) =>
                                                                setreviewforms((prev) => ({
                                                                    ...prev,
                                                                    [booking._id]: {
                                                                        ...prev[booking._id],
                                                                        comment: e.target.value
                                                                    }
                                                                }))
                                                            }
                                                            maxLength={1000}
                                                            rows={3}
                                                            className="w-full border border-slate-200 rounded-xl p-4 text-sm text-slate-800 outline-none resize-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                                        />

                                                        <div className="flex items-center justify-between gap-3 mt-3">
                                                            <p className="text-xs text-slate-400">
                                                                Optional comment · Max 1000 characters
                                                            </p>

                                                            <button
                                                                type="button"
                                                                onClick={() => submitreviews(booking._id)}
                                                                disabled={reviewloading[booking._id]}
                                                                className="px-5 py-3 bg-[#078f8b] hover:bg-[#067a77] text-white rounded-xl text-sm font-bold transition disabled:opacity-50"
                                                            >
                                                                {reviewloading[booking._id]
                                                                    ? "Submitting..."
                                                                    : "Submit Review"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Footer information */}
                <div className="mt-9 bg-white border border-[#e1efeb] rounded-2xl p-5 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#e5f7f2] text-[#078f8b] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.86L1.82 18a2 2 0 001.7 3h16.96a2 2 0 001.7-3L13.7 3.86a2 2 0 00-3.4 0z" />
                        </svg>
                    </div>

                    <div>
                        <h4 className="font-bold text-slate-800 text-sm">
                            Need help with a booking?
                        </h4>

                        <p className="text-xs text-slate-500 mt-1 leading-5">
                            Contact the service provider directly for booking-related updates. Only pending bookings can be cancelled from this page.
                        </p>
                    </div>
                </div>

            </div>
        </main>
    );
}

/* Statistics card */
function StatCard({ title, count, accent, icon }) {
    const styles = {
        teal: "bg-[#e5f7f2] text-[#078f8b]",
        amber: "bg-amber-50 text-amber-600",
        blue: "bg-blue-50 text-blue-600",
        green: "bg-green-50 text-green-600"
    };

    const icons = {
        total: "▤",
        pending: "◷",
        active: "↗",
        completed: "✓"
    };

    return (
        <div className="bg-white border border-[#e1efeb] rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-semibold text-slate-500">
                    {title}
                </span>

                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${styles[accent]}`}>
                    {icons[icon]}
                </div>
            </div>

            <p className="text-3xl font-bold text-slate-900">
                {count}
            </p>
        </div>
    );
}

/* Booking information item */
function InfoItem({ label, value, icon }) {
    const icons = {
        user: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" />
        ),
        service: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-6-6h12M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
        ),
        calendar: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8 3v4m8-4v4M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
        ),
        status: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        )
    };

    return (
        <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 bg-[#effaf7] text-[#078f8b] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {icons[icon]}
                </svg>
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-400 mb-1">
                    {label}
                </p>

                <p className="text-sm font-semibold text-slate-800 capitalize break-words">
                    {value}
                </p>
            </div>
        </div>
    );
}

export default Mybooking;
