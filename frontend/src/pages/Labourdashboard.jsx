
import { useState, useCallback, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../context/Authcontext";

function Labourdashboard() {
    const { user } = useAuth();

    const [loading, setloading] = useState(true);
    const [error, seterror] = useState("");
    const [bookings, setbookings] = useState([]);
    const [updatingId, setupdatingId] = useState("");
    const [message, setmessage] = useState("");

    const fetchbooking = useCallback(async () => {
        setloading(true);
        seterror("");

        try {
            const response = await api.get("/bookings/labourer/my");
            setbookings(response.data);
        } catch (err) {
            seterror(
                err.response?.data?.error || "Failed to fetch labour data"
            );
        } finally {
            setloading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            fetchbooking();
        } else {
            setloading(false);
        }
    }, [user, fetchbooking]);

    const handlebooking = async (bookingId, action) => {
        const actions = {
            accept: "accept",
            reject: "reject",
            on_the_way: "start travelling",
            arrived: "mark yourself as arrived",
            work_started: "start work",
            complete: "mark this booking as completed"
        };

        if (!window.confirm(`Are you sure you want to ${actions[action]} this booking?`)) {
            return;
        }

        try {
            setupdatingId(bookingId);
            seterror("");
            setmessage("");

            if (action === "accept" || action === "reject") {
                await api.patch(`/bookings/${bookingId}/${action}`);
            } else {
                const status = action === "complete" ? "completed" : action;

                await api.patch(`/bookings/${bookingId}/progress`, {
                    status
                });
            }

            const successmessage = {
                accept: "Booking accepted successfully!",
                reject: "Booking rejected.",
                on_the_way: "You are on the way!",
                arrived: "Arrival marked successfully!",
                work_started: "Work started successfully!",
                complete: "Booking completed successfully!"
            };

            setmessage(successmessage[action]);
            await fetchbooking();

        } catch (err) {
            seterror(
                err.response?.data?.error || "Failed to update booking"
            );
        } finally {
            setupdatingId("");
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

    const getStatusClass = (status) =>
        `inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${
            statusStyles[status?.toLowerCase()] ||
            "bg-slate-100 text-slate-700 border-slate-200"
        }`;

    const formatStatus = (status) =>
        status?.replaceAll("_", " ") || "Pending";

    if (loading) {
        return (
            <main className="min-h-screen bg-[#f3faf8] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-11 h-11 border-4 border-[#c8eee5] border-t-[#078f8b] rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">
                        Loading your dashboard...
                    </p>
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="min-h-screen bg-[#f3faf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl border border-[#e1efeb] shadow-sm p-10 text-center max-w-md w-full">
                    <div className="w-16 h-16 rounded-2xl bg-[#e5f7f2] text-[#078f8b] flex items-center justify-center mx-auto mb-5">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8zm10 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">
                        Labourer Dashboard
                    </h1>
                    <p className="text-slate-500">
                        Please log in to continue.
                    </p>
                </div>
            </main>
        );
    }

    if (
        user.verificationStatus !== "approved" ||
        user.isVerified !== true
    ) {
        const isRejected = user.verificationStatus === "rejected";

        return (
            <main className="min-h-screen bg-[#f3faf8] px-4 py-12">
                <div className="max-w-3xl mx-auto">

                    <p className="text-sm font-bold tracking-widest text-[#078f8b] mb-2">
                        SAHYOGCONNECT
                    </p>

                    <h1 className="text-3xl font-bold text-slate-900">
                        Labourer Dashboard
                    </h1>

                    <p className="text-slate-500 mt-2 mb-8">
                        Welcome, {user.name || "Labourer"}
                    </p>

                    {user.verificationStatus === "pending" && (
                        <div className="bg-white border border-amber-200 rounded-3xl p-7 shadow-sm mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>

                            <h2 className="text-xl font-bold text-amber-800 mb-2">
                                Verification Pending
                            </h2>

                            <p className="text-sm text-amber-700 leading-6">
                                Your verification application is currently under admin review.
                                You will be able to manage bookings after approval.
                            </p>
                        </div>
                    )}

                    {isRejected && (
                        <div className="bg-white border border-red-200 rounded-3xl p-7 shadow-sm mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-5">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>

                            <h2 className="text-xl font-bold text-red-800 mb-2">
                                Verification Rejected
                            </h2>

                            <p className="text-sm text-red-700 leading-6">
                                {user.verificationNote ||
                                    "Your application was rejected. Please contact support for assistance."}
                            </p>
                        </div>
                    )}

                    {!user.verificationStatus && (
                        <div className="bg-white border border-amber-200 rounded-3xl p-7 shadow-sm mb-5">
                            <h2 className="text-xl font-bold text-amber-800 mb-2">
                                Verification Required
                            </h2>

                            <p className="text-sm text-amber-700 leading-6">
                                Please complete your verification application before accessing labourer dashboard features.
                            </p>
                        </div>
                    )}

                    <button
                        onClick={fetchbooking}
                        disabled={loading}
                        className="px-6 py-3 bg-[#078f8b] hover:bg-[#067a77] text-white rounded-xl text-sm font-bold transition disabled:opacity-50"
                    >
                        Refresh Status
                    </button>
                </div>
            </main>
        );
    }

    const pending = bookings.filter(
        (b) => b.status === "pending"
    ).length;

    const accepted = bookings.filter(
        (b) => b.status === "accepted"
    ).length;

    const completed = bookings.filter(
        (b) => b.status === "completed"
    ).length;

    const inProgress = bookings.filter(
        (b) => ["on_the_way", "arrived", "work_started"].includes(b.status)
    ).length;

    return (
        <main className="min-h-screen bg-[#f3faf8] py-8 sm:py-12 px-4">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-9">
                    <div>
                        <p className="text-sm font-bold tracking-widest text-[#078f8b] mb-2">
                            SAHYOGCONNECT / DASHBOARD
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                            Welcome back, {user.name || "Labourer"}!
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Manage your bookings and keep track of your work.
                        </p>
                    </div>

                    <button
                        onClick={fetchbooking}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-[#dceee8] hover:border-[#078f8b] text-slate-700 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M20 7v5h-5M4 17v-5h5m11-2a8 8 0 00-14.5-3M4 14a8 8 0 0014.5 3" />
                        </svg>
                        Refresh
                    </button>
                </header>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-9">

                    <StatCard
                        title="Pending Requests"
                        count={pending}
                        description="Waiting for your response"
                        accent="amber"
                        icon="clock"
                    />

                    <StatCard
                        title="Accepted"
                        count={accepted}
                        description="Confirmed bookings"
                        accent="green"
                        icon="check"
                    />

                    <StatCard
                        title="In Progress"
                        count={inProgress}
                        description="Active work bookings"
                        accent="blue"
                        icon="activity"
                    />

                    <StatCard
                        title="Completed"
                        count={completed}
                        description="Successfully finished"
                        accent="teal"
                        icon="trophy"
                    />

                </section>

                {/* Notifications */}
                {message && (
                    <div className="flex items-start gap-3 bg-green-50 border border-green-200 text-green-800 rounded-2xl px-5 py-4 mb-5">
                        <span className="text-lg">✓</span>
                        <p className="text-sm font-semibold">{message}</p>
                    </div>
                )}

                {error && (
                    <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 mb-5">
                        <span className="text-lg">!</span>
                        <p className="text-sm font-semibold">{error}</p>
                    </div>
                )}

                {/* Booking requests */}
                <section>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                Booking Requests
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Review and manage your customer bookings.
                            </p>
                        </div>

                        <span className="px-4 py-2 rounded-xl bg-[#e5f7f2] text-[#078f8b] text-sm font-bold w-fit">
                            {bookings.length} Total Bookings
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
                                Customer booking requests will appear here when someone books your services.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {bookings.map((booking) => (
                                <article
                                    key={booking._id}
                                    className="bg-white border border-[#e1efeb] rounded-3xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                >
                                    {/* Booking heading */}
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

                                    {/* Customer details */}
                                    <div className="p-5 sm:p-6">
                                        <h4 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-4">
                                            Customer information
                                        </h4>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                            <InfoItem
                                                label="Customer name"
                                                value={booking.userId?.name || "N/A"}
                                                icon="user"
                                            />

                                            <InfoItem
                                                label="Email address"
                                                value={booking.userId?.email || "N/A"}
                                                icon="mail"
                                            />

                                            <InfoItem
                                                label="Phone number"
                                                value={booking.userId?.phone || "N/A"}
                                                icon="phone"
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

                                        </div>

                                        {/* Action buttons */}
                                        {booking.status === "pending" && (
                                            <div className="mt-6 pt-5 border-t border-slate-100">
                                                <p className="text-sm font-semibold text-slate-700 mb-3">
                                                    Respond to this request
                                                </p>

                                                <div className="flex flex-wrap gap-3">
                                                    <ActionButton
                                                        label="Accept Booking"
                                                        loading={updatingId === booking._id}
                                                        disabled={!!updatingId}
                                                        onClick={() => handlebooking(booking._id, "accept")}
                                                        color="primary"
                                                    />

                                                    <ActionButton
                                                        label="Reject"
                                                        disabled={!!updatingId}
                                                        onClick={() => handlebooking(booking._id, "reject")}
                                                        color="danger"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {booking.status === "accepted" && (
                                            <ActionSection>
                                                <ActionButton
                                                    label="Start Travelling"
                                                    loading={updatingId === booking._id}
                                                    disabled={!!updatingId}
                                                    onClick={() => handlebooking(booking._id, "on_the_way")}
                                                    color="primary"
                                                />
                                            </ActionSection>
                                        )}

                                        {booking.status === "on_the_way" && (
                                            <ActionSection>
                                                <ActionButton
                                                    label="Mark as Arrived"
                                                    loading={updatingId === booking._id}
                                                    disabled={!!updatingId}
                                                    onClick={() => handlebooking(booking._id, "arrived")}
                                                    color="primary"
                                                />
                                            </ActionSection>
                                        )}

                                        {booking.status === "arrived" && (
                                            <ActionSection>
                                                <ActionButton
                                                    label="Start Work"
                                                    loading={updatingId === booking._id}
                                                    disabled={!!updatingId}
                                                    onClick={() => handlebooking(booking._id, "work_started")}
                                                    color="primary"
                                                />
                                            </ActionSection>
                                        )}

                                        {booking.status === "work_started" && (
                                            <ActionSection>
                                                <ActionButton
                                                    label="Complete Work"
                                                    loading={updatingId === booking._id}
                                                    disabled={!!updatingId}
                                                    onClick={() => handlebooking(booking._id, "complete")}
                                                    color="success"
                                                />
                                            </ActionSection>
                                        )}

                                        {["completed", "rejected", "cancelled"].includes(booking.status) && (
                                            <div className="mt-5 pt-4 border-t border-slate-100">
                                                <p className="text-sm text-slate-400">
                                                    {booking.status === "completed"
                                                        ? "This booking has been completed."
                                                        : `This booking has been ${booking.status}.`}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

/* Statistics card */
function StatCard({ title, count, description, accent, icon }) {
    const styles = {
        amber: {
            bg: "bg-amber-50",
            text: "text-amber-600",
            border: "border-amber-100"
        },
        green: {
            bg: "bg-green-50",
            text: "text-green-600",
            border: "border-green-100"
        },
        blue: {
            bg: "bg-blue-50",
            text: "text-blue-600",
            border: "border-blue-100"
        },
        teal: {
            bg: "bg-[#e5f7f2]",
            text: "text-[#078f8b]",
            border: "border-[#d1eee5]"
        }
    };

    const icons = {
        clock: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        ),
        check: (
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 12l4 4L19 6" />
        ),
        activity: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l3-8 4 16 3-8h4" />
        ),
        trophy: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4zm0 2H3v2a4 4 0 004 4m10-6h4v2a4 4 0 01-4 4" />
        )
    };

    const style = styles[accent];

    return (
        <div className="bg-white border border-[#e1efeb] rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-semibold text-slate-500">
                    {title}
                </span>

                <div className={`w-11 h-11 rounded-xl ${style.bg} ${style.text} flex items-center justify-center`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {icons[icon]}
                    </svg>
                </div>
            </div>

            <p className="text-3xl font-bold text-slate-900">
                {count}
            </p>

            <p className="text-xs text-slate-400 mt-2">
                {description}
            </p>
        </div>
    );
}

/* Customer information item */
function InfoItem({ label, value, icon }) {
    const icons = {
        user: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" />
        ),
        mail: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M3 6l9 7 9-7M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
        ),
        phone: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M4 4h4l2 5-3 2a16 16 0 006 6l2-3 5 2v4a2 2 0 01-2 2A18 18 0 012 6a2 2 0 012-2z" />
        ),
        calendar: (
            <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8 3v4m8-4v4M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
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

                <p className="text-sm font-semibold text-slate-800 break-words">
                    {value}
                </p>
            </div>
        </div>
    );
}

/* Action button */
function ActionButton({ label, onClick, disabled, loading, color = "primary" }) {
    const colors = {
        primary: "bg-[#078f8b] hover:bg-[#067a77] text-white shadow-[#078f8b]/20",
        success: "bg-green-600 hover:bg-green-700 text-white shadow-green-600/20",
        danger: "bg-white hover:bg-red-50 text-red-600 border border-red-200"
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`px-5 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                color !== "danger" ? `shadow-md ${colors[color]}` : colors[color]
            }`}
        >
            {loading ? "Updating..." : label}
        </button>
    );
}

function ActionSection({ children }) {
    return (
        <div className="mt-6 pt-5 border-t border-slate-100">
            {children}
        </div>
    );
}

export default Labourdashboard;
