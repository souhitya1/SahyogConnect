import { Link } from "react-router-dom";
import { useAuth } from "../context/Authcontext";

function Navbar() {
    const { user, logout } = useAuth();
    const homelink = user?.role == "laborer" ? "/labour-dashboard": "/";

    return (
        <nav className="flex items-center gap-5 px-6 py-4 bg-white border-b border-slate-200">
            <Link to={homelink} className="font-bold text-slate-900 text-base tracking-tight">
                SahyogConnect
            </Link>

            {user ? (
                <>
                    <span className="text-sm text-slate-600 mr-auto">
                        Welcome, <span className="font-semibold text-slate-900">{user.name}</span>
                    </span>

                    {user.role === "user" && (
                        <>
                            <Link
                                to="/bookings"
                                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                            >
                                My booking
                            </Link>
                            <Link
                                to="/sahyog-ai"
                                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                            >
                                Sahyog AI
                            </Link>
                        </>
                    )}

                    {user.role === "laborer" && (
                        <>
                            {user?.role === "laborer" &&
                                user?.verificationStatus === "approved" &&
                                user?.isVerified === true && (
                                    <Link
                                        to="/labour"
                                        className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                                    >
                                        Become a labour
                                    </Link>
                                )}
                            <Link
                                to="/labour-dashboard"
                                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                            >
                                My dashboard
                            </Link>
                            {user?.role === "laborer" && (
                                <Link
                                    to="/labour-verification"
                                    className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                                >
                                    Verify
                                </Link>
                            )}
                        </>
                    )}

                    <button
                        onClick={logout}
                        className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </>
            ) : (
                <div className="ml-auto flex items-center gap-4">
                    <Link
                        to="/login"
                        className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                    >
                        Login
                    </Link>
                    <Link
                        to="/signup"
                        className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-lg transition-colors"
                    >
                        Signup
                    </Link>
                </div>
            )}
        </nav>
    );
}

export default Navbar;