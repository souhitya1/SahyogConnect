
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Adminlogin() {
    const navigate = useNavigate();

    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [error, seterror] = useState("");
    const [loading, setloading] = useState(false);
    const [showPassword, setshowPassword] = useState(false);

    const handlesubmit = async (e) => {
        e.preventDefault();

        setloading(true);
        seterror("");

        try {
            await api.post("/auth/admin-login", {
                email,
                password
            });

            window.location.href = "/admin/verification";
        } catch (err) {
            seterror(
                err.response?.data?.error ||
                "Admin login failed. Please check your credentials."
            );
        } finally {
            setloading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#effaf8] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-xl border border-[#dcefeb]">

                {/* Left Panel */}
                <div className="hidden md:flex flex-col justify-between bg-[#078f8b] text-white p-10 lg:p-12">

                    <div>
                        <p className="text-xl font-bold tracking-wide">
                            SahyogConnect
                        </p>

                        <div className="mt-20">
                            <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center text-3xl mb-7">
                                ⚙
                            </div>

                            <h1 className="text-4xl font-bold leading-tight">
                                Admin
                                <br />
                                Control Center
                            </h1>

                            <p className="text-teal-50 mt-5 leading-relaxed">
                                Manage verification applications and help
                                maintain a trusted community of service providers.
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-white/20 pt-6">
                        <p className="text-sm text-teal-100">
                            Secure administrative access
                        </p>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="p-7 sm:p-10 lg:p-14 flex flex-col justify-center">

                    <div className="mb-8">
                        <div className="md:hidden text-[#078f8b] font-bold text-xl mb-8">
                            SahyogConnect
                        </div>

                        <p className="text-sm font-semibold text-[#078f8b] mb-2">
                            ADMINISTRATION
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800">
                            Admin Login
                        </h2>

                        <p className="text-sm text-slate-500 mt-3">
                            Sign in to access the administration dashboard.
                        </p>
                    </div>

                    <form onSubmit={handlesubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Admin Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter admin email"
                                value={email}
                                onChange={(e) => setemail(e.target.value)}
                                required
                                autoComplete="username"
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter admin password"
                                    value={password}
                                    onChange={(e) => setpassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-20 text-sm outline-none focus:border-[#078f8b] focus:ring-4 focus:ring-[#078f8b]/10 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setshowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#078f8b]"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#078f8b] hover:bg-[#067875] disabled:bg-teal-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition shadow-sm"
                        >
                            {loading ? "Signing in..." : "Login as Admin"}
                        </button>

                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <p className="text-xs text-center text-slate-400">
                            Restricted access. Authorized administrators only.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Adminlogin;
