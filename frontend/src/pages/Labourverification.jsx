import { useState } from "react";
import { useAuth } from "../context/Authcontext";
import api from "../api/axios";

function Labourverification(){
    const {user} = useAuth();
    const [form,setform] = useState({
         address: "",
        experience: "",
        idType: "",
        idNumber: ""
    })
    const [loading,setloading] = useState(false);
    const [message,setmessage] = useState("");
    const [error,seterror] = useState("");

    const handlechange = (e)=>{
        const {name,value} = e.target;
        setform(prev=>({
            ...prev,
            [name]: value,
            ...(name == "idType"?{idNumber: ""}:{})
        }));
    }
    const handlesubmit = async(e)=>{
        e.preventDefault();
        setloading(true);
        setmessage("");
        seterror("");
        try{
            if (form.idType === "Aadhaar" &&
          !/^\d{4}$/.test(form.idNumber)) {
            alert("Enter the last 4 digits of your Aadhaar number.");
        return;
}

       if (form.idType === "Voter ID" &&
           !/^[A-Za-z0-9]{10}$/.test(form.idNumber)) {
            alert("Enter a valid 10-character Voter ID number.");
           return;
}
          const response = await api.post("/verification/submit",
          {
            ...form,
            experience: Number(form.experience)
          }
        )
        setmessage(response.data.message);
        }catch(err){
            seterror(
                err.response?.data?.error ||
                "Could not submit your application."
            );
        }finally{
            setloading(false);
        }
    }
    if(!user){
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <p className="text-slate-600">Please log in first</p>
            </div>
        );
    }
    if(user.role != "laborer"){
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <p className="text-slate-600">You have to be a labour first</p>
            </div>
        );
    }
    if(user.verificationStatus == "approved" && user.isVerified == true){
        return(
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Verification complete</h2>
                    <p className="text-slate-600">Your verification is approved</p>
                </div>
            </div>
        )
    }
    if(user.verificationStatus == "pending"){
        return(
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Verification pending</h2>
                    <p className="text-slate-600">Your verification application has been submitted.
                      Please wait until the admin approves it.</p>
                </div>
            </div>
        )
    }
    return(
      <main className="max-w-xl mx-auto my-10 px-4">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-7">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Labourer Verification</h1>

            <p className="text-sm text-slate-500 mb-5">
                Complete this form to submit your verification
                application to the SahyogConnect admin.
            </p>

            {message && (
                <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2.5 mb-4">{message}</p>
            )}

            {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">{error}</p>
            )}

            <form onSubmit={handlesubmit} className="flex flex-col">
                <label htmlFor="address" className="text-sm font-semibold text-slate-700 mb-2">
                    Residential address
                </label>

                <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handlechange}
                    required
                    maxLength={300}
                    placeholder="Enter your residential address"
                    className="block w-full box-border border border-slate-300 rounded-xl px-3 py-3 mb-4.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />

                <label htmlFor="experience" className="text-sm font-semibold text-slate-700 mb-2">
                    Years of work experience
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
                    className="block w-full box-border border border-slate-300 rounded-xl px-3 py-3 mb-4.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />

                <label htmlFor="idType" className="text-sm font-semibold text-slate-700 mb-2">
                    Identity document type
                </label>

                <select
                    id="idType"
                    name="idType"
                    value={form.idType}
                    onChange={handlechange}
                    required
                    className="block w-full box-border border border-slate-300 rounded-xl px-3 py-3 mb-4.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                >
                    <option value="">
                        Select document type
                    </option>
                    <option value="Aadhaar">
                        Aadhaar
                    </option>
                    <option value="Voter ID">
                        Voter ID
                    </option>
                </select>
            {
                form.idType &&(
                    <div className="flex flex-col mb-4.5">
                        <label className="text-sm font-semibold text-slate-700 mb-2">
                            {form.idType == "Aadhaar"
                            ? " Last 4 digits"
                            : "Voter ID number"
                            }
                        </label>
                        <input
                         type="text"
                         name= "idNumber"
                         value={form.idNumber}
                         onChange={handlechange}
                         placeholder={
                            form.idType == "Aadhaar"
                            ? "Enter last 4 digits"
                            : "Enter Voter ID number"
                         }
                          maxLength={form.idType === "Aadhaar" ? 4 : 10}
                          required
                          className="block w-full box-border border border-slate-300 rounded-xl px-3 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                        />
                    </div>
                )
            }
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4.5 py-3 bg-green-700 hover:bg-green-800 disabled:bg-green-300 disabled:cursor-not-allowed text-white border-0 rounded-xl cursor-pointer font-semibold text-sm transition-colors"
                >
                    {loading
                        ? "Submitting..."
                        : "Submit for Verification"}
                </button>
            </form>
        </div>
        </main>
    )
}
export default Labourverification;