
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Adminverification() {
    const { user } = useAuth();

    const [applications, setapplications] = useState([]);
    const [loading, setloading] = useState(true);
    const [error, seterror] = useState("");
    const [message, setmessage] = useState("");
    const [processing, setprocessing] = useState("");

    const fetchapplications = useCallback(async () => {
        try {
            setloading(true);
            seterror("");

            const response = await api.get("/verification/pending");
            setapplications(response.data);
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                "Could not fetch verification applications."
            );
        } finally {
            setloading(false);
        }
    }, []);

    useEffect(() => {
        if (user?.isAdmin === true) {
            fetchapplications();
        } else {
            setloading(false);
        }
    }, [user, fetchapplications]);

    const handlereview = async (id, status) => {
        try {
            seterror("");
            setmessage("");
            setprocessing(id);

            const response = await api.patch(
                `/verification/${id}/review`,
                {
                    status,
                    note: status === "approved"
                        ? "Verification approved."
                        : "Verification rejected."
                }
            );

            setmessage(response.data.message);

            setapplications((previous) =>
                previous.filter(
                    (application) => application._id !== id
                )
            );
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                "Could not update verification status."
            );
        } finally {
            setprocessing("");
        }
    };

    // Authentication checks
    if (!user) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl p-10 text-center shadow-sm border border-[#dcefeb]">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">
                        Login Required
                    </h2>
                    <p className="text-slate-500">
                        Please log in to access the admin dashboard.
                    </p>
                </div>
            </div>
        );
    }

    if (user.isAdmin !== true) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl p-10 text-center shadow-sm border border-[#dcefeb]">
                    <h2 className="text-xl font-bold text-red-600 mb-2">
                        Access Denied
                    </h2>
                    <p className="text-slate-500">
                        Only authorized administrators can access this page.
                    </p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[#b9e4db] border-t-[#078f8b] rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 text-sm">
                        Loading verification applications...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#effaf8] px-4 py-10 sm:py-14">

            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-9">

                    <div>
                        <p className="text-sm font-semibold text-[#078f8b] mb-2">
                            SAHYOGCONNECT / ADMIN
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
                            Verification Dashboard
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Review and manage labourer verification applications.
                        </p>
                    </div>

                    <button
                        onClick={fetchapplications}
                        disabled={loading}
                        className="bg-[#078f8b] hover:bg-[#067875] disabled:bg-teal-300 text-white font-semibold text-sm px-5 py-3 rounded-xl transition"
                    >
                        ↻ Refresh Applications
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

                    <div className="bg-white rounded-2xl border border-[#dcefeb] p-6 shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">
                            Pending Applications
                        </p>

                        <h2 className="text-3xl font-bold text-[#078f8b] mt-2">
                            {applications.length}
                        </h2>

                        <p className="text-xs text-slate-400 mt-2">
                            Awaiting admin review
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#dcefeb] p-6 shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">
                            Dashboard Status
                        </p>

                        <div className="flex items-center gap-2 mt-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#078f8b]"></span>
                            <span className="text-lg font-bold text-slate-800">
                                Active
                            </span>
                        </div>

                        <p className="text-xs text-slate-400 mt-2">
                            Administrator access enabled
                        </p>
                    </div>
                </div>

                {/* Messages */}
                {message && (
                    <div className="bg-[#e8f7f4] border border-[#b9e4db] text-[#067875] rounded-xl px-4 py-3 mb-6 text-sm">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 mb-6 text-sm">
                        {error}
                    </div>
                )}

                {/* Applications */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            Pending Applications
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">
                            Review applicant details before making a decision.
                        </p>
                    </div>

                    <span className="bg-[#e8f7f4] text-[#078f8b] text-sm font-bold px-3 py-1.5 rounded-full">
                        {applications.length} Pending
                    </span>
                </div>

                {applications.length === 0 ? (
                    <div className="bg-white border border-[#dcefeb] rounded-3xl p-12 text-center shadow-sm">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#e8f7f4] text-[#078f8b] flex items-center justify-center text-3xl mb-5">
                            ✓
                        </div>

                        <h3 className="text-xl font-bold text-slate-800 mb-2">
                            All Caught Up!
                        </h3>

                        <p className="text-slate-500 text-sm">
                            There are no pending verification applications right now.
                        </p>

                        <button
                            onClick={fetchapplications}
                            className="mt-6 text-[#078f8b] font-semibold text-sm hover:underline"
                        >
                            Refresh Applications
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">

                        {applications.map((application) => (
                            <div
                                key={application._id}
                                className="bg-white border border-[#dcefeb] rounded-3xl shadow-sm overflow-hidden"
                            >

                                {/* Card Header */}
                                <div className="p-6 sm:p-7 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">
                                            {application.name}
                                        </h3>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {application.email}
                                        </p>
                                    </div>

                                    <span className="w-fit bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold px-3 py-1.5 rounded-full">
                                        ● Pending Review
                                    </span>
                                </div>

                                {/* Applicant Details */}
                                <div className="p-6 sm:p-7">

                                    <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">

                                        <div>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                Phone Number
                                            </p>
                                            <p className="text-sm font-medium text-slate-700">
                                                {application.phone || "Not available"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                Work Experience
                                            </p>
                                            <p className="text-sm font-medium text-slate-700">
                                                {application.verificationExperience} years
                                            </p>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                Residential Address
                                            </p>
                                            <p className="text-sm text-slate-700 leading-relaxed">
                                                {application.verificationAddress}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                Identity Document
                                            </p>
                                            <p className="text-sm font-medium text-slate-700">
                                                {application.verificationIdType}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                ID Number
                                            </p>
                                            <p className="text-sm font-medium text-slate-700">
                                                {application.verificationIdNumber}
                                            </p>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">
                                                Submitted At
                                            </p>
                                            <p className="text-sm text-slate-700">
                                                {application.verificationSubmittedAt
                                                    ? new Date(
                                                        application.verificationSubmittedAt
                                                    ).toLocaleString()
                                                    : "Not available"}
                                            </p>
                                        </div>

                                    </div>

                                    {/* Actions */}
                                    <div className="border-t border-slate-100 mt-7 pt-6 flex flex-col sm:flex-row gap-3">

                                        <button
                                            disabled={processing === application._id}
                                            onClick={() =>
                                                handlereview(application._id, "approved")
                                            }
                                            className="flex-1 bg-[#078f8b] hover:bg-[#067875] disabled:bg-teal-300 text-white font-semibold py-3 rounded-xl text-sm transition"
                                        >
                                            {processing === application._id
                                                ? "Processing..."
                                                : "✓ Approve Application"}
                                        </button>

                                        <button
                                            disabled={processing === application._id}
                                            onClick={() =>
                                                handlereview(application._id, "rejected")
                                            }
                                            className="flex-1 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 text-red-600 font-semibold py-3 rounded-xl text-sm transition"
                                        >
                                            {processing === application._id
                                                ? "Processing..."
                                                : "✕ Reject Application"}
                                        </button>

                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-xs text-slate-400">
                        SahyogConnect Admin Panel · Verification Management
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Adminverification;
