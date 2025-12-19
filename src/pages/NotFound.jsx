import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-mono text-white">
      <div className="max-w-md w-full border-2 border-red-600 p-8 text-center shadow-[0_0_20px_rgba(220,38,38,0.5)]">
        
        <h1 className="text-6xl mb-4">💀</h1>
        
        {/* Your Funny Messages */}
        <h2 className="text-2xl font-bold text-red-500 mb-2 uppercase tracking-tighter">
          Error dito mr briones!
        </h2>
        
        <p className="text-yellow-400 text-4xl font-black mb-8 ">
          GET OUTTT!!!
        </p>

       

        <button
          onClick={() => navigate("/dashboard")}
          className="w-full bg-white text-black font-bold py-3 hover:bg-red-600 hover:text-white transition-colors"
        >
          ESCAPE BACK TO DASHBOARD
        </button>
      </div>
    </div>
  );
}