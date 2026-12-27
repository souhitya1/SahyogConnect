
import { useState } from "react";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Labourverification() {
    const { user } = useAuth();

    const [form, setform] = useState({
        address: "",
        experience: "",
        idType: "",
        idNumber: ""
    });

    const [loading, setloading] = useState(false);
    const [message, setmessage] = useState("");
    const [error, seterror] = useState("");

    const handlechange = (e) => {
        const { name, value } = e.target;

        setform((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "idType" ? { idNumber: "" } : {})
        }));

        seterror("");
    };

    const handlesubmit = async (e) => {
        e.preventDefault();

        setmessage("");
        seterror("");

        if (
            form.idType === "Aadhaar" &&
            !/^\d{4}$/.test(form.idNumber)
        ) {
            seterror("Enter the last 4 digits of your Aadhaar number.");
            return;
        }

        if (
            form.idType === "Voter ID" &&
            !/^[A-Za-z0-9]{10}$/.test(form.idNumber)
        ) {
            seterror("Enter a valid 10-character Voter ID number.");
            return;
        }

        if (
            Number(form.experience) < 0 ||
            Number(form.experience) > 70
        ) {
            seterror("Experience must be between 0 and 70 years.");
            return;
        }

        setloading(true);

        try {
            const response = await api.post("/verification/submit", {
                ...form,
                experience: Number(form.experience)
            });

            setmessage(response.data.message);
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                "Could not submit your application."
            );
        } finally {
            setloading(false);
        }
    };

    // Login check
    if (!user) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-sm border border-[#dcefeb] p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">
                        Login Required
                    </h2>
                    <p className="text-slate-500">
                        Please log in first to complete your verification.
                    </p>
                </div>
            </div>
        );
    }

    // Role check
    if (user.role !== "laborer") {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-sm border border-[#dcefeb] p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">
                        Labourer Account Required
                    </h2>
                    <p className="text-slate-500">
                        You need a labourer account to submit a verification application.
                    </p>
                </div>
            </div>
        );
    }

    // Approved status
    if (
        user.verificationStatus === "approved" &&
        user.isVerified === true
    ) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-sm border border-[#dcefeb] p-10 text-center max-w-md w-full">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#e8f7f4] text-[#078f8b] flex items-center justify-center text-3xl">
                        ✓
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-3">
                        Verification Complete
                    </h2>

                    <p className="text-slate-500">
                        Congratulations! Your verification has been approved.
                        You can now create your labour profile.
                    </p>
                </div>
            </div>
        );
    }

    // Pending status
    if (user.verificationStatus === "pending") {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-sm border border-[#dcefeb] p-10 text-center max-w-md w-full">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-3xl">
                        ◷
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-3">
                        Verification Pending
                    </h2>

                    <p className="text-slate-500 leading-relaxed">
                        Your verification application has been submitted
                        successfully. Please wait until the admin reviews
                        and approves your application.
                    </p>

                    <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700">
                        Your application is currently under review.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#effaf8] px-4 py-10 sm:py-14">

            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-9">
                    <p className="text-sm font-semibold text-[#078f8b] mb-2">
                        SAHYOGCONNECT / VERIFICATION
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
                        Verify Your Identity
                    </h1>

                    <p className="text-slate-500 mt-3 max-w-2xl">
                        Complete your verification to become a trusted
                        service provider on SahyogConnect.
                    </p>
                </div>

                <div className="grid lg:grid-cols-[1fr_300px] gap-7 items-start">

                    {/* Verification Form */}
                    <div className="bg-white border border-[#dcefeb] rounded-3xl shadow-sm p-6 sm:p-9">

                        <div className="mb-7">
                            <h2 className="text-xl font-bold text-slate-800">
                                Verification Application
                            </h2>

                            <p className="text-sm text-slate-400 mt-2">
                                Provide accurate information for admin review.
                            </p>
                        </div>

                        {message && (
                            <div className="text-sm text-[#067875] bg-[#e8f7f4] border border-[#b9e4db] rounded-xl px-4 py-3 mb-5">
                                {message}
                            </div>
                        )}

                        {error && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handlesubmit} className="space-y-6">

                            {/* Address */}
                            <div>
                                <label
                                    htmlFor="address"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Residential Address *
                                </label>

                                <textarea
                                    id="address"
                                    name="address"
                                    value={form.address}
                                    onChange={handlechange}
                                    required
                                    maxLength={300}
                                    rows={3}
                                    placeholder="Enter your complete residential address"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none resize-y focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                />

                                <p className="text-xs text-slate-400 mt-1 text-right">
                                    {form.address.length}/300 characters
                                </p>
                            </div>

                            {/* Experience */}
                            <div>
                                <label
                                    htmlFor="experience"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Years of Work Experience *
                                </label>

                                <input
                                    id="experience"
                                    type="number"
                                    name="experience"
                                    min="0"
                                    max="70"
                                    step="1"
                                    value={form.experience}
                                    onChange={handlechange}
                                    required
                                    placeholder="e.g. 5"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                />
                            </div>

                            {/* ID Type */}
                            <div>
                                <label
                                    htmlFor="idType"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Identity Document Type *
                                </label>

                                <select
                                    id="idType"
                                    name="idType"
                                    value={form.idType}
                                    onChange={handlechange}
                                    required
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 bg-white outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                >
                                    <option value="" disabled>
                                        Select identity document
                                    </option>
                                    <option value="Aadhaar">
                                        Aadhaar
                                    </option>
                                    <option value="Voter ID">
                                        Voter ID
                                    </option>
                                </select>
                            </div>

                            {/* ID Number */}
                            {form.idType && (
                                <div>
                                    <label
                                        htmlFor="idNumber"
                                        className="block text-sm font-semibold text-slate-700 mb-2"
                                    >
                                        {form.idType === "Aadhaar"
                                            ? "Last 4 Digits of Aadhaar *"
                                            : "Voter ID Number *"}
                                    </label>

                                    <input
                                        id="idNumber"
                                        type="text"
                                        name="idNumber"
                                        value={form.idNumber}
                                        onChange={handlechange}
                                        maxLength={form.idType === "Aadhaar" ? 4 : 10}
                                        required
                                        placeholder={
                                            form.idType === "Aadhaar"
                                                ? "Enter last 4 digits"
                                                : "Enter 10-character Voter ID"
                                        }
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                    />

                                    <p className="text-xs text-slate-400 mt-2">
                                        {form.idType === "Aadhaar"
                                            ? "Only the last 4 digits are requested."
                                            : "Enter your 10-character Voter ID."}
                                    </p>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#078f8b] hover:bg-[#067875] disabled:bg-teal-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition shadow-sm"
                            >
                                {loading
                                    ? "Submitting Application..."
                                    : "Submit for Verification"}
                            </button>

                        </form>
                    </div>

                    {/* Side Information */}
                    <div className="space-y-5">

                        <div className="bg-[#078f8b] text-white rounded-3xl p-6">
                            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl mb-5">
                                ✓
                            </div>

                            <h3 className="text-xl font-bold mb-3">
                                Why Verify?
                            </h3>

                            <p className="text-sm text-teal-50 leading-relaxed">
                                Verification helps build trust between
                                customers and service providers.
                            </p>
                        </div>

                        <div className="bg-white border border-[#dcefeb] rounded-3xl p-6">
                            <h3 className="font-bold text-slate-800 mb-4">
                                What Happens Next?
                            </h3>

                            <div className="space-y-5">
                                <div className="flex gap-3">
                                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#e8f7f4] text-[#078f8b] flex items-center justify-center text-sm font-bold">
                                        1
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-700">
                                            Submit Application
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Provide your details.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#e8f7f4] text-[#078f8b] flex items-center justify-center text-sm font-bold">
                                        2
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-700">
                                            Admin Review
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Admin checks your application.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#e8f7f4] text-[#078f8b] flex items-center justify-center text-sm font-bold">
                                        3
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-700">
                                            Get Verified
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Create your labour profile.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </main>
    );
}

export default Labourverification;
