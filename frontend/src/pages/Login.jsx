import { useState} from "react";
import { useNavigate,Link } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Login(){
     const navigate = useNavigate();
     const {checkauth} = useAuth()
     const [form,setform] = useState({
        email: "",
        password: ""
     })
     const [loading,setloading] = useState(false);
     const [error,seterror] = useState("");
     const handleform = (e) =>{
        setform({...form,[e.target.name]: e.target.value});
     }
     const handlechange = async(e) =>{
        e.preventDefault();
        seterror("");
        setloading(true);
        try{
            const response = await api.post("/auth/login",{
                email: form.email.trim(),
                password: form.password,
            });
            const loggedinuser = await checkauth();
            if(loggedinuser?.role == "laborer"){
                navigate("/labour");
            }else if(loggedinuser?.role == "user"){
                navigate("/");
            }else{
                seterror("user not found");
            }
        }catch(err){
         seterror(err.response?.data?.error || "Signup failed");
        }finally{
            setloading(false);
        }  
     }
     return(
        <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-lg p-9 max-w-sm w-full">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Login</h2>

            <form onSubmit={handlechange} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Email</label>
                    <input
                        placeholder="Enter email"
                        onChange={handleform}
                        name="email"
                        value={form.email}
                        type="text"
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Password</label>
                    <input
                        placeholder="Enter password"
                        onChange={handleform}
                        name="password"
                        value={form.password}
                        type="password"
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl transition-colors mt-1"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>

            {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mt-4">
                    {error}
                </p>
            )}

            <p className="text-sm text-slate-600 mt-5 text-center">
                Don't have an account?{" "}
                <Link to="/signup" className="text-blue-600 font-semibold hover:text-blue-700">
                    Sign Up
                </Link>
            </p>
          </div>
        </div>
     )
}
export default Login;