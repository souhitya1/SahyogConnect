
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Login() {
    const navigate = useNavigate();
    const { checkauth } = useAuth();

    const [form, setform] = useState({
        email: "",
        password: ""
    });

    const [loading, setloading] = useState(false);
    const [error, seterror] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleform = (e) => {
        setform({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handlechange = async (e) => {
        e.preventDefault();
        seterror("");
        setloading(true);

        try {
            await api.post("/auth/login", {
                email: form.email.trim(),
                password: form.password
            });

            const loggedinuser = await checkauth();

            if (loggedinuser?.role === "laborer") {
                navigate("/labour");
            } else if (loggedinuser?.role === "user") {
                navigate("/");
            } else {
                seterror("Unable to retrieve user details.");
            }
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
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
                    <div className="inline-flex items-center gap-2 bg-white border border-[#d6eae6] rounded-full px-4 py-2 text-sm font-semibold text-[#078f8b] mb-7">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                d="M9 12l2 2 4-4m5-5v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V5l8-3 8 3z" />
                        </svg>
                        Local work, built on trust
                    </div>

                    <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
                        Good work starts with a connection.
                    </h1>

                    <p className="text-lg leading-8 text-slate-600 mt-6 max-w-lg">
                        Meet the skilled people who keep homes and neighbourhoods moving.
                    </p>

                    {/* Illustration card */}
                    <div className="mt-10 bg-white border border-[#dcebe8] rounded-3xl p-7 shadow-sm">

                        <div className="h-64 flex items-center justify-center relative overflow-hidden rounded-2xl bg-[#f4fbfa]">
                            <div className="absolute w-64 h-52 rounded-full bg-[#dff3ef] bottom-0" />

                            <svg viewBox="0 0 360 250" className="relative w-full h-full max-w-sm" fill="none">
                                {/* Door */}
                                <rect x="224" y="25" width="95" height="195" rx="3" fill="#c8e5e2" />
                                <rect x="236" y="38" width="70" height="180" fill="#e9f8f6" />
                                <rect x="244" y="49" width="54" height="162" fill="#b4d9d6" />
                                <path d="M256 60H288V200H256V60Z" fill="#d9f0ed" />
                                <circle cx="282" cy="130" r="3" fill="#078f8b" />

                                {/* Ground */}
                                <path d="M28 221H330" stroke="#b9d9d5" strokeWidth="3" strokeLinecap="round" />

                                {/* Tool bag */}
                                <rect x="53" y="173" width="69" height="47" rx="9" fill="#078f8b" />
                                <path d="M72 173V163C72 151 103 151 103 163V173" stroke="#173348" strokeWidth="6" strokeLinecap="round" />
                                <path d="M70 190H105" stroke="#b9efea" strokeWidth="4" />

                                {/* Legs */}
                                <path d="M153 147L145 213H169L177 151" fill="#203b54" />
                                <path d="M179 150L186 213H208L199 146" fill="#203b54" />
                                <path d="M145 211H172V222H143C138 222 139 215 145 211Z" fill="#172b40" />
                                <path d="M184 211H209L218 220H184V211Z" fill="#172b40" />

                                {/* Body */}
                                <path d="M144 87Q158 73 180 78L205 91L201 155H143L137 109Q135 95 144 87Z" fill="#19334c" />
                                <path d="M165 80L176 99L188 80" stroke="#e2f1ef" strokeWidth="3" />
                                <path d="M175 100V153" stroke="#547087" strokeWidth="2" />
                                <rect x="184" y="112" width="12" height="13" rx="2" fill="#078f8b" />

                                {/* Arms */}
                                <path d="M144 96L124 145L111 174" stroke="#c9823f" strokeWidth="13" strokeLinecap="round" />
                                <path d="M202 99L219 131L231 151" stroke="#c9823f" strokeWidth="13" strokeLinecap="round" />
                                <circle cx="109" cy="177" r="8" fill="#d99a5c" />
                                <circle cx="232" cy="153" r="8" fill="#d99a5c" />

                                {/* Head */}
                                <rect x="156" y="42" width="43" height="46" rx="17" fill="#c9823f" />
                                <path d="M154 59Q151 28 176 30Q204 28 202 56L196 46Q180 51 158 44Z" fill="#172b40" />
                                <path d="M168 66H170M187 66H189" stroke="#172b40" strokeWidth="3" strokeLinecap="round" />
                                <path d="M171 76Q179 82 187 75" stroke="#fff" strokeWidth="2" strokeLinecap="round" />

                                {/* Helmet */}
                                <path d="M150 44Q151 13 177 13Q203 13 205 44H150Z" fill="#f2bd39" />
                                <path d="M145 44H209" stroke="#d69c21" strokeWidth="6" strokeLinecap="round" />
                                <path d="M164 20Q177 15 190 20" stroke="#ffdf76" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                        </div>

                        <div className="border-t border-[#dcebe8] mt-5 pt-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-[#e6f6f3] flex items-center justify-center text-[#078f8b]">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                        d="M9 12l2 2 4-4m5-5v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V5l8-3 8 3z" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-bold text-slate-800">Verified local professionals</p>
                                <p className="text-sm text-slate-500">A better way to find help nearby</p>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-slate-500">
                    Building stronger communities together.
                </p>
            </section>

            {/* RIGHT PANEL */}
            <section className="flex flex-col min-h-screen px-5 sm:px-10 lg:px-14 xl:px-20 py-8">

                <div className="flex justify-between items-center lg:justify-end">
                    <Link to="/" className="lg:hidden text-xl font-extrabold text-slate-900">
                        Sahyog<span className="text-[#078f8b]">Connect</span>
                    </Link>

                    <Link to="/" className="text-sm font-medium text-slate-600 hover:text-[#078f8b] flex items-center gap-2">
                        <span>←</span> Back to home
                    </Link>
                </div>

                <div className="flex-1 flex items-center justify-center py-10">
                    <div className="w-full max-w-lg">

                        <p className="text-[#078f8b] font-bold mb-3">
                            Welcome back
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                            Log in to SahyogConnect
                        </h2>

                        <p className="text-slate-500 mt-3 mb-10">
                            Find your next booking or manage your work.
                        </p>

                        <form onSubmit={handlechange} className="space-y-6">

                            <div>
                                <label className="block text-sm font-semibold text-slate-800 mb-2">
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleform}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-[#d7e3e1] px-4 py-3 outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                />
                                <p className="text-sm text-slate-500 mt-2">
                                    Use the email linked to your account.
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-semibold text-slate-800">
                                        Password
                                    </label>
                                </div>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={form.password}
                                        onChange={handleform}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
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
                            </div>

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
                                {loading ? "Logging in..." : "Log in"}
                            </button>

                        </form>

                        <p className="text-center text-slate-600 mt-9">
                            New to SahyogConnect?{" "}
                            <Link to="/signup" className="font-bold text-[#078f8b] hover:underline">
                                Create an account
                            </Link>
                        </p>

                        <div className="flex items-center justify-center gap-2 text-sm text-slate-500 mt-10">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <rect x="5" y="10" width="14" height="11" rx="2" strokeWidth="2" />
                                <path d="M8 10V7a4 4 0 018 0v3" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            Your information stays protected.
                        </div>
                    </div>
                </div>

                <p className="text-xs text-center text-slate-400 py-2">
                    © 2026 SahyogConnect
                </p>
            </section>
        </div>
    );
}

export default Login;
