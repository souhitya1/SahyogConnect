
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Signup() {
    const navigate = useNavigate();
    const { checkauth } = useAuth();

    const [form, setform] = useState({
        name: "",
        phone: "",
        email: "",
        password: "",
        role: "user"
    });

    const [error, seterror] = useState("");
    const [loading, setloading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);

    const handlechange = (e) => {
        setform({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleform = async (e) => {
        e.preventDefault();
        seterror("");

        if (!agreed) {
            seterror("Please agree to continue.");
            return;
        }

        setloading(true);

        try {
            await api.post("/auth/signup", {
                ...form,
                name: form.name.trim(),
                email: form.email.trim()
            });

            const newuser = await checkauth();

            if (newuser?.role === "laborer") {
                navigate("/labour");
            } else if (newuser?.role === "user") {
                navigate("/");
            } else {
                seterror("Could not retrieve user details.");
            }

        } catch (err) {
            const response = err.response?.data;

            if (Array.isArray(response?.errors)) {
                seterror(response.errors.join(", "));
            } else {
                seterror(
                    response?.error ||
                    response?.message ||
                    "Signup failed. Please try again."
                );
            }
        } finally {
            setloading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-white">

            {/* LEFT PANEL */}
            <section className="hidden lg:flex flex-col justify-between bg-[#effaf8] px-12 xl:px-16 py-10">

                <Link to="/" className="flex items-center gap-3 w-fit">
                    <div className="w-11 h-11 bg-[#078f8b] rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                d="M8 11l4 4 8-8M3 12l6-6 3 3 3-3 6 6M3 12v7h18v-7" />
                        </svg>
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                        Sahyog<span className="text-[#078f8b]">Connect</span>
                    </span>
                </Link>

                <div className="max-w-xl my-12">

                    <p className="text-[#078f8b] font-bold mb-5">
                        Your next chapter starts here
                    </p>

                    <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
                        Find good help. Find good work.
                    </h1>

                    <p className="text-lg leading-8 text-slate-600 mt-6 max-w-lg">
                        One local network for customers and the professionals who make a difference every day.
                    </p>

                    {/* Community illustration */}
                    <div className="mt-10 bg-white border border-[#dcebe8] rounded-3xl p-7 shadow-sm">

                        <div className="h-64 rounded-2xl bg-[#f4fbfa] flex items-center justify-center overflow-hidden relative">

                            <div className="absolute w-72 h-48 rounded-full bg-[#dff3ef] bottom-0" />

                            <svg viewBox="0 0 380 250" className="relative w-full h-full max-w-sm" fill="none">

                                {/* Background */}
                                <rect x="115" y="35" width="150" height="175" rx="5" fill="#c9e7e3" />
                                <rect x="127" y="47" width="126" height="160" fill="#e7f7f5" />
                                <path d="M190 48V205" stroke="#b3d9d5" strokeWidth="3" />

                                {/* Ground */}
                                <path d="M30 216H350" stroke="#b9d9d5" strokeWidth="3" strokeLinecap="round" />

                                {/* Left person legs */}
                                <path d="M87 148L83 210H105L111 150" fill="#087e78" />
                                <path d="M83 208H105L110 217H80Z" fill="#172b40" />

                                {/* Left person body */}
                                <path d="M80 95Q96 82 113 95L126 156H75Z" fill="#078f8b" />
                                <path d="M94 93L103 111L111 93" stroke="#d9f2ee" strokeWidth="3" />

                                {/* Left person head */}
                                <circle cx="98" cy="76" r="20" fill="#c9823f" />
                                <path d="M78 76Q74 48 99 49Q121 50 119 75L110 61Q94 68 80 62Z" fill="#172b40" />

                                {/* Middle person legs */}
                                <path d="M169 151L164 210H186L191 151" fill="#263e56" />
                                <path d="M191 151L200 210H220L211 151" fill="#263e56" />
                                <path d="M164 208H188L189 217H160Z" fill="#172b40" />
                                <path d="M198 208H220L226 217H199Z" fill="#172b40" />

                                {/* Middle person body */}
                                <path d="M163 96Q185 80 209 97L216 158H160Z" fill="#7db9ad" />
                                <path d="M184 98V155" stroke="#4d8c83" strokeWidth="2" />

                                {/* Middle head */}
                                <circle cx="187" cy="75" r="21" fill="#b9753e" />
                                <path d="M166 73Q164 48 187 48Q211 48 208 74L198 61Q184 66 168 61Z" fill="#172b40" />

                                {/* Right person legs */}
                                <path d="M267 148L263 210H286L292 150" fill="#078f8b" />
                                <path d="M289 150L299 210H319L310 148" fill="#078f8b" />
                                <path d="M263 208H288V217H258Z" fill="#172b40" />
                                <path d="M297 208H319L325 217H298Z" fill="#172b40" />

                                {/* Right person body */}
                                <path d="M261 94Q286 78 310 95L319 158H255Z" fill="#078f8b" />
                                <path d="M280 96L289 111L299 96" stroke="#d9f2ee" strokeWidth="3" />

                                {/* Right head */}
                                <circle cx="287" cy="73" r="21" fill="#c9823f" />
                                <path d="M266 71Q267 44 290 46Q310 48 310 71L299 58Q285 65 268 58Z" fill="#172b40" />

                                {/* Helmet */}
                                <path d="M264 54Q266 32 288 32Q311 32 313 54H264Z" fill="#f1bd3c" />
                                <path d="M260 54H317" stroke="#d9a42d" strokeWidth="5" strokeLinecap="round" />

                                {/* Toolbox */}
                                <rect x="318" y="174" width="34" height="32" rx="5" fill="#203b54" />
                                <path d="M326 174V167H344V174" stroke="#203b54" strokeWidth="4" />
                                <path d="M328 185H343" stroke="#b9d9d5" strokeWidth="3" />

                                {/* Plant */}
                                <path d="M345 210V183M345 194Q329 178 329 188Q331 199 345 198M345 189Q357 172 360 184Q358 195 345 194" stroke="#078f8b" strokeWidth="3" strokeLinecap="round" />
                                <path d="M334 210H357L354 220H337Z" fill="#d9a47d" />
                            </svg>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-5">
                            <span className="bg-[#eaf8f5] text-[#24534e] text-sm font-medium rounded-full px-3 py-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="9" cy="8" r="4" strokeWidth="2" />
                                    <path strokeWidth="2" strokeLinecap="round" d="M2 21v-2a7 7 0 0114 0v2M16 11a4 4 0 010-7M19 14a5 5 0 013 5v2" />
                                </svg>
                                Customers
                            </span>

                            <span className="bg-[#eaf8f5] text-[#24534e] text-sm font-medium rounded-full px-3 py-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <rect x="3" y="7" width="18" height="14" rx="2" strokeWidth="2" />
                                    <path strokeWidth="2" strokeLinecap="round" d="M8 7V4h8v3M3 12h18" />
                                </svg>
                                Professionals
                            </span>

                            <span className="bg-[#eaf8f5] text-[#24534e] text-sm font-medium rounded-full px-3 py-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="2" d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0z" />
                                    <circle cx="12" cy="10" r="2" strokeWidth="2" />
                                </svg>
                                Local first
                            </span>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-slate-500">
                    Building stronger communities together.
                </p>
            </section>

            {/* RIGHT PANEL */}
            <section className="flex flex-col min-h-screen px-5 sm:px-10 lg:px-12 xl:px-16 py-8">

                <div className="flex justify-between items-center lg:justify-end">
                    <Link to="/" className="lg:hidden text-xl font-extrabold text-slate-900">
                        Sahyog<span className="text-[#078f8b]">Connect</span>
                    </Link>

                    <Link to="/" className="text-sm font-medium text-slate-600 hover:text-[#078f8b]">
                        ← Home
                    </Link>
                </div>

                <div className="flex-1 flex items-center justify-center py-10">
                    <div className="w-full max-w-xl">

                        <p className="text-[#078f8b] font-bold mb-3">
                            Create your account
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                            Join SahyogConnect
                        </h2>

                        <p className="text-slate-500 mt-3 mb-8">
                            Choose how you'd like to use the platform.
                        </p>

                        <form onSubmit={handleform} className="space-y-6">

                            {/* ROLE SELECTION */}
                            <div>
                                <p className="font-semibold text-slate-800 mb-4">
                                    Choose your role
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                    <label className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                                        form.role === "user"
                                            ? "border-[#078f8b] bg-[#effaf8]"
                                            : "border-slate-200 hover:border-[#b8d9d4]"
                                    }`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="user"
                                            checked={form.role === "user"}
                                            onChange={handlechange}
                                            className="sr-only"
                                        />

                                        <div className="flex items-start gap-3">
                                            <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                                form.role === "user"
                                                    ? "border-[#078f8b]"
                                                    : "border-slate-300"
                                            }`}>
                                                {form.role === "user" && (
                                                    <div className="w-2.5 h-2.5 bg-[#078f8b] rounded-full" />
                                                )}
                                            </div>

                                            <div>
                                                <p className="font-bold text-slate-800">
                                                    Customer
                                                </p>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    Find and book trusted local help.
                                                </p>
                                            </div>
                                        </div>
                                    </label>

                                    <label className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                                        form.role === "laborer"
                                            ? "border-[#078f8b] bg-[#effaf8]"
                                            : "border-slate-200 hover:border-[#b8d9d4]"
                                    }`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="laborer"
                                            checked={form.role === "laborer"}
                                            onChange={handlechange}
                                            className="sr-only"
                                        />

                                        <div className="flex items-start gap-3">
                                            <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                                form.role === "laborer"
                                                    ? "border-[#078f8b]"
                                                    : "border-slate-300"
                                            }`}>
                                                {form.role === "laborer" && (
                                                    <div className="w-2.5 h-2.5 bg-[#078f8b] rounded-full" />
                                                )}
                                            </div>

                                            <div>
                                                <p className="font-bold text-slate-800">
                                                    Labourer
                                                </p>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    Show your skills and manage jobs.
                                                </p>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* NAME AND EMAIL */}
                            <div className="grid sm:grid-cols-2 gap-4">

                                <div>
                                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                                        Full name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handlechange}
                                        placeholder="e.g. Asha Mehta"
                                        autoComplete="name"
                                        required
                                        className="w-full rounded-xl border border-[#d7e3e1] px-4 py-3 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handlechange}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        required
                                        className="w-full rounded-xl border border-[#d7e3e1] px-4 py-3 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                    />
                                </div>

                            </div>

                            {/* PHONE AND PASSWORD */}
                            <div className="grid sm:grid-cols-2 gap-4">

                                <div>
                                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                                        Phone number
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handlechange}
                                        placeholder="+91 98765 43210"
                                        autoComplete="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                        pattern="[6-9][0-9]{9}"
                                        title="Enter a valid 10-digit Indian phone number"
                                        required
                                        className="w-full rounded-xl border border-[#d7e3e1] px-4 py-3 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                                        Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={form.password}
                                            onChange={handlechange}
                                            placeholder="Create a password"
                                            autoComplete="new-password"
                                            required
                                            className="w-full rounded-xl border border-[#d7e3e1] px-4 py-3 pr-12 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#078f8b]"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.5 10.5 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.3 2.5-2.5 3.5M6.2 6.2C3.8 7.7 2.5 10 2 12c1 3 5 7 10 7 1.1 0 2.2-.2 3.2-.6" />
                                                </svg>
                                            ) : (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                                                    <circle cx="12" cy="12" r="3" strokeWidth="2" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>

                                    <p className="text-xs text-slate-500 mt-2">
                                        Use a mix of letters and numbers.
                                    </p>
                                </div>

                            </div>

                            {/* TERMS */}
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="mt-1 w-4 h-4 accent-[#078f8b]"
                                />

                                <span className="text-sm text-slate-600">
                                    I agree to the Terms of Service and Privacy Policy.
                                </span>
                            </label>

                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-[#078f8b] hover:bg-[#067c78] disabled:opacity-60 text-white font-semibold py-3.5 transition shadow-sm"
                            >
                                {loading ? "Creating account..." : "Create account"}
                            </button>

                        </form>

                        <p className="text-center text-slate-600 mt-8">
                            Already have an account?{" "}
                            <Link to="/login" className="font-bold text-[#078f8b] hover:underline">
                                Log in
                            </Link>
                        </p>

                        <p className="text-center text-xs text-slate-500 mt-10">
                            Your existing account system is unchanged.
                        </p>

                    </div>
                </div>

                <p className="text-xs text-center text-slate-400 py-2">
                    © 2026 SahyogConnect
                </p>
            </section>
        </div>
    );
}

export default Signup;
