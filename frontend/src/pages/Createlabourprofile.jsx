import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/Authcontext";
import { useState } from "react";

function Createlabourprofile(){
    const {user } = useAuth();
    const navigate = useNavigate();
    const[form,setform]= useState({
        category: "",
        skills: "",
        hourlyRate: "",
        bio: "",
        lat: "",
        lng: ""
    })
    const [error,seterror] = useState("");
    const[loading,setloading] = useState(false);
    const [success,setsuccess] = useState("");
    const [photo, setphoto] = useState(null);
    const [preview, setpreview] = useState("");

    const detectLocation = () => {
        seterror("");
        if (!navigator.geolocation) {
            seterror("Geolocation is not supported by your browser");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setform((f)=>({
                    ...f,
                  lat: pos.coords.latitude.toString(),
                  lng: pos.coords.longitude.toString(),
                }));
            },
            () => {
                seterror("Could not get your location. Please allow location access.");
            }
        );
    };

    const handlephotochange = (e)=>{
        const file = e.target.files[0];
        if(!file) return;
        setphoto(file);
        setpreview(URL.createObjectURL(file));
    }

    const handleChange = (e)=>{
        setform({...form,[e.target.name]: e.target.value});
    }

    const handlesubmit = async(e)=>{
     e.preventDefault();
     seterror("");
     setsuccess("");
     setloading(true);
      if (!form.lng || !form.lat) {
            seterror("Please set your location before submitting.");
            setloading(false);
            return;
        }
     try{
        const formData = new FormData();
        formData.append("category",form.category);
        formData.append("skills", form.skills);
        formData.append("hourlyRate", form.hourlyRate);
        formData.append("bio", form.bio);
        formData.append("lat", form.lat);
        formData.append("lng", form.lng);
       if(photo){
        formData.append("photo",photo);
       }
       const response = await api.post("/labour",formData);
       setsuccess("Profile saved! You're now visible in search.")
     }catch(err){
      seterror(err.response?.data?.error || "Cannot get profile");
     }finally{
        setloading(false)
     }
    }

    if(!user){
        return(
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
                    <p className="text-slate-600">Please log in to create a laborer profile.</p>
                </div>
            </div>
        );
    }

    if (
    user.verificationStatus !== "approved" ||
    user.isVerified !== true
    ) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-900 mb-3">Verification Required</h2>
                    <p className="text-slate-600 mb-6">
                        You cannot create a labourer profile until
                        the admin approves your verification.
                    </p>
                    <button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
                        onClick={() => navigate("/labour-verification")}
                    >
                        Complete Verification
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex justify-center px-4 py-12">
            <div className="bg-white rounded-2xl shadow-lg p-9 sm:p-10 max-w-xl w-full">
                <div className="mb-7">
                    <h1 className="text-2xl font-bold text-slate-900 mb-1">
                        Create / Update Laborer Profile
                    </h1>
                    <p className="text-sm text-slate-500">
                        This information is shown to customers searching for your services.
                    </p>
                </div>

                <form onSubmit={handlesubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="category" className="text-sm font-semibold text-slate-700">
                            Category
                        </label>
                        <select
                            id="category"
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                        >
                            <option value="" disabled>Select a category</option>
                            <option value="electrician">Electrician</option>
                            <option value="plumber">Plumber</option>
                            <option value="carpenter">Carpenter</option>
                            <option value="painter">Painter</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="bio" className="text-sm font-semibold text-slate-700">
                            Bio
                        </label>
                        <textarea
                            id="bio"
                            name="bio"
                            value={form.bio}
                            onChange={handleChange}
                            placeholder="Describe your experience"
                            rows={3}
                            required
                            className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 resize-y focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-slate-700">Profile Photo</label>
                        <div className="flex items-center gap-4">
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Profile preview"
                                    className="w-18 h-18 rounded-full object-cover border-2 border-slate-200"
                                />
                            ) : (
                                <div className="w-18 h-18 rounded-full bg-slate-100 border border-dashed border-slate-300 text-slate-400 text-[11px] flex items-center justify-center text-center">
                                    No photo
                                </div>
                            )}
                            <label className="border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
                                Choose photo
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handlephotochange}
                                    hidden
                                />
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="hourlyRate" className="text-sm font-semibold text-slate-700">
                                Hourly Rate (₹)
                            </label>
                            <input
                                id="hourlyRate"
                                type="number"
                                name="hourlyRate"
                                value={form.hourlyRate}
                                onChange={handleChange}
                                required
                                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="skills" className="text-sm font-semibold text-slate-700">
                                Skills
                            </label>
                            <input
                                id="skills"
                                type="text"
                                name="skills"
                                value={form.skills}
                                onChange={handleChange}
                                placeholder="wiring, repair, installation"
                                className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-slate-700">Location</label>
                            <button
                                type="button"
                                onClick={detectLocation}
                                className="text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors"
                            >
                                Detect my location
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="lng" className="text-xs font-medium text-slate-400">
                                    Longitude
                                </label>
                                <input
                                    id="lng"
                                    type="text"
                                    name="lng"
                                    value={form.lng}
                                    onChange={handleChange}
                                    required
                                    className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="lat" className="text-xs font-medium text-slate-400">
                                    Latitude
                                </label>
                                <input
                                    id="lat"
                                    type="text"
                                    name="lat"
                                    value={form.lat}
                                    onChange={handleChange}
                                    required
                                    className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                            {error}
                        </p>
                    )}
                    {success && (
                        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2.5">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl transition-colors mt-1"
                    >
                        {loading ? "Saving..." : "Save Profile"}
                    </button>
                </form>
            </div>
        </div>
    );
}
export default Createlabourprofile;