import { useState } from "react";
import { useNavigate,Link } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Signup(){
    const navigate = useNavigate();
    const {checkauth} = useAuth();
    const [form,setform] = useState({
        name: "",
        phone: "",
        email: "",
        password: "",
        role: "user" 
    });
    const [error,seterror] = useState("");
    const [loading,setloading] = useState(false);
    const handlechange = (e) =>{
        setform({...form, [e.target.name]: e.target.value});
    }
    const handleform = async(e) =>{
        e.preventDefault();
        seterror("");
        setloading(true);
        try{
           const response =await api.post("/auth/signup",form);
           const newuser = response.data.user;
           await checkauth();
        if(newuser?.role == "laborer"){
            navigate("/labour")
        }else if(newuser?.role == "user"){
            navigate("/");
        }else{
         seterror("Could not retrieve user details");
        }
        }catch(err){
         const response = err.response?.data;
         if(response?.errors){
            seterror(response.errors.join(", "))
         }else{
            seterror(response?.errors || "Signup failed")
         }
        }finally{
            setloading(false);
        }
    }
    return(
        <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-lg p-9 max-w-sm w-full">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Signup</h2>

            <form onSubmit={handleform} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Name</label>
                    <input
                        placeholder="Enter your name"
                        name="name"
                        type="text"
                        onChange={handlechange}
                        value={form.name}
                        required
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Email</label>
                    <input
                        placeholder="Enter your email"
                        name="email"
                        type="text"
                        onChange={handlechange}
                        value={form.email}
                        required
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Password</label>
                    <input
                        placeholder="Enter your password"
                        name="password"
                        type="password"
                        onChange={handlechange}
                        value={form.password}
                        required
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">Phone number</label>
                    <input
                        placeholder="Enter your number"
                        name="phone"
                        type="Number"
                        onChange={handlechange}
                        value={form.phone}
                        required
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700">I am a</label>
                    <select
                        id="role"
                        onChange={handlechange}
                        value={form.role}
                        name="role"
                        className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                    >
                        <option value="user">Customer</option>
                        <option value="laborer">Laborer</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl transition-colors mt-1"
                >
                    {loading ? "Signing up..." : "Sign Up"}
                </button>
            </form>

            {error && (
    <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
        {error}
    </div>
)}

            <p className="text-sm text-slate-600 mt-5 text-center">
                Already have an account?{" "}
                <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700">
                    Login
                </Link>
            </p>
          </div>
        </div>
    );
}
export default Signup;