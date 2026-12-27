
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/Authcontext";

function Createlabourprofile() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [form, setform] = useState({
        category: "",
        skills: "",
        hourlyRate: "",
        bio: "",
        lat: "",
        lng: ""
    });

    const [error, seterror] = useState("");
    const [loading, setloading] = useState(false);
    const [success, setsuccess] = useState("");
    const [photo, setphoto] = useState(null);
    const [preview, setpreview] = useState("");

    const detectLocation = () => {
        seterror("");

        if (!navigator.geolocation) {
            seterror("Geolocation is not supported by your browser.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setform((f) => ({
                    ...f,
                    lat: pos.coords.latitude.toString(),
                    lng: pos.coords.longitude.toString()
                }));
            },
            () => {
                seterror("Could not get your location. Please allow location access.");
            }
        );
    };

    const handlephotochange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setphoto(file);
        setpreview(URL.createObjectURL(file));
    };

    const handleChange = (e) => {
        setform({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handlesubmit = async (e) => {
        e.preventDefault();
        seterror("");
        setsuccess("");

        if (!form.lng || !form.lat) {
            seterror("Please set your location before submitting.");
            return;
        }

        setloading(true);

        try {
            const formData = new FormData();

            formData.append("category", form.category);
            formData.append("skills", form.skills);
            formData.append("hourlyRate", form.hourlyRate);
            formData.append("bio", form.bio);
            formData.append("lat", form.lat);
            formData.append("lng", form.lng);

            if (photo) {
                formData.append("photo", photo);
            }

            await api.post("/labour", formData);

            setsuccess("Your labour profile has been saved successfully!");
        } catch (err) {
            seterror(err.response?.data?.error || "Could not save your profile.");
        } finally {
            setloading(false);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-lg p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-800 mb-3">
                        Login Required
                    </h2>
                    <p className="text-slate-500 mb-6">
                        Please log in to create your labour profile.
                    </p>
                    <button
                        onClick={() => navigate("/login")}
                        className="bg-[#078f8b] hover:bg-[#067875] text-white px-6 py-3 rounded-xl font-semibold"
                    >
                        Login
                    </button>
                </div>
            </div>
        );
    }

    if (
        user.verificationStatus !== "approved" ||
        user.isVerified !== true
    ) {
        return (
            <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4">
                <div className="bg-white rounded-3xl shadow-lg p-10 text-center max-w-md w-full">
                    <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-5 text-2xl">
                        !
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-3">
                        Verification Required
                    </h2>

                    <p className="text-slate-500 mb-7 leading-relaxed">
                        Your verification must be approved by the admin before
                        you can create a labourer profile.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/labour-verification")}
                        className="bg-[#078f8b] hover:bg-[#067875] text-white font-semibold px-6 py-3 rounded-xl transition"
                    >
                        Complete Verification
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#effaf8] px-4 py-10 sm:py-14">

            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-9">
                    <p className="text-sm font-semibold text-[#078f8b] mb-2">
                        SAHYOGCONNECT / LABOUR PROFILE
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
                        Build Your Professional Profile
                    </h1>

                    <p className="text-slate-500 mt-3 max-w-2xl">
                        Tell customers about your services, experience and pricing.
                        A complete profile helps customers find and trust you.
                    </p>
                </div>

                <div className="grid lg:grid-cols-[1fr_300px] gap-7 items-start">

                    {/* Main Form */}
                    <div className="bg-white rounded-3xl shadow-sm border border-[#dcefeb] p-6 sm:p-9">

                        <form onSubmit={handlesubmit} className="space-y-7">

                            {/* Category */}
                            <div>
                                <label
                                    htmlFor="category"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    Service Category *
                                </label>

                                <select
                                    id="category"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 bg-white outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                >
                                    <option value="" disabled>
                                        Select your profession
                                    </option>
                                    <option value="electrician">Electrician</option>
                                    <option value="plumber">Plumber</option>
                                    <option value="carpenter">Carpenter</option>
                                    <option value="painter">Painter</option>
                                </select>
                            </div>

                            {/* Bio */}
                            <div>
                                <label
                                    htmlFor="bio"
                                    className="block text-sm font-semibold text-slate-700 mb-2"
                                >
                                    About You *
                                </label>

                                <textarea
                                    id="bio"
                                    name="bio"
                                    value={form.bio}
                                    onChange={handleChange}
                                    placeholder="Describe your experience, services and what makes your work special..."
                                    rows={4}
                                    required
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none resize-y focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                />
                            </div>

                            {/* Photo */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-3">
                                    Profile Photo
                                </label>

                                <div className="flex items-center gap-5">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Profile preview"
                                            className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 rounded-2xl bg-[#e8f7f4] border border-dashed border-[#9bd5cb] flex items-center justify-center text-[#078f8b] text-2xl">
                                            +
                                        </div>
                                    )}

                                    <div>
                                        <label className="inline-block cursor-pointer bg-[#e8f7f4] hover:bg-[#d8f1ec] text-[#078f8b] px-4 py-2.5 rounded-xl text-sm font-semibold transition">
                                            Upload Photo
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handlephotochange}
                                                hidden
                                            />
                                        </label>

                                        <p className="text-xs text-slate-400 mt-2">
                                            JPG, PNG or WEBP
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Rate and skills */}
                            <div className="grid sm:grid-cols-2 gap-5">

                                <div>
                                    <label
                                        htmlFor="hourlyRate"
                                        className="block text-sm font-semibold text-slate-700 mb-2"
                                    >
                                        Hourly Rate (₹) *
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                            ₹
                                        </span>

                                        <input
                                            id="hourlyRate"
                                            type="number"
                                            min="1"
                                            name="hourlyRate"
                                            value={form.hourlyRate}
                                            onChange={handleChange}
                                            required
                                            placeholder="500"
                                            className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="skills"
                                        className="block text-sm font-semibold text-slate-700 mb-2"
                                    >
                                        Skills
                                    </label>

                                    <input
                                        id="skills"
                                        type="text"
                                        name="skills"
                                        value={form.skills}
                                        onChange={handleChange}
                                        placeholder="Wiring, repair, installation"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10"
                                    />
                                </div>
                            </div>

                            {/* Location */}
                            <div className="border border-[#dcefeb] bg-[#f7fcfa] rounded-2xl p-5">

                                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            Your Service Location
                                        </h3>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Used to show your profile to nearby customers.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={detectLocation}
                                        className="bg-white border border-[#b9e4db] text-[#078f8b] hover:bg-[#e8f7f4] px-4 py-2 rounded-xl text-xs font-semibold transition"
                                    >
                                        Detect My Location
                                    </button>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="lat"
                                            className="block text-xs font-medium text-slate-500 mb-2"
                                        >
                                            Latitude *
                                        </label>

                                        <input
                                            id="lat"
                                            type="text"
                                            name="lat"
                                            value={form.lat}
                                            onChange={handleChange}
                                            required
                                            placeholder="Latitude"
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="lng"
                                            className="block text-xs font-medium text-slate-500 mb-2"
                                        >
                                            Longitude *
                                        </label>

                                        <input
                                            id="lng"
                                            type="text"
                                            name="lng"
                                            value={form.lng}
                                            onChange={handleChange}
                                            required
                                            placeholder="Longitude"
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b]"
                                        />
                                    </div>
                                </div>

                                {form.lat && form.lng && (
                                    <p className="text-xs text-[#078f8b] mt-3 font-medium">
                                        Location coordinates added successfully.
                                    </p>
                                )}
                            </div>

                            {/* Messages */}
                            {error && (
                                <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="bg-[#e8f7f4] border border-[#b9e4db] text-[#067875] text-sm rounded-xl px-4 py-3">
                                    {success}
                                    <button
                                        type="button"
                                        onClick={() => navigate("/labour-dashboard")}
                                        className="block mt-3 font-semibold underline"
                                    >
                                        Go to Labour Dashboard →
                                    </button>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#078f8b] hover:bg-[#067875] disabled:bg-teal-300 text-white font-semibold py-3.5 rounded-xl transition shadow-sm shadow-teal-900/10"
                            >
                                {loading ? "Saving Profile..." : "Save Labour Profile"}
                            </button>

                        </form>
                    </div>

                    {/* Side Information */}
                    <div className="space-y-5">

                        <div className="bg-[#078f8b] text-white rounded-3xl p-6">
                            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl mb-5">
                                ✦
                            </div>

                            <h3 className="text-xl font-bold mb-3">
                                Grow With SahyogConnect
                            </h3>

                            <p className="text-sm text-teal-50 leading-relaxed">
                                Create a detailed profile so customers can discover
                                your services and connect with you.
                            </p>
                        </div>

                        <div className="bg-white border border-[#dcefeb] rounded-3xl p-6">
                            <h3 className="font-bold text-slate-800 mb-4">
                                Profile Checklist
                            </h3>

                            <div className="space-y-4 text-sm text-slate-500">
                                <p>✓ Choose your service category</p>
                                <p>✓ Write a clear professional bio</p>
                                <p>✓ Add your skills and hourly rate</p>
                                <p>✓ Upload a profile photo</p>
                                <p>✓ Set your service location</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Createlabourprofile;
