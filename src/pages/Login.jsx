import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; // Added Link
import { AlertCircle, Loader2 } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); 
    
    if (!username.trim() || !password.trim()) {
      setError("Please enter your credentials");
      return;
    }
    
    setLoading(true);

    try {
      const authHeader = "Basic " + btoa(`${username.trim()}:${password.trim()}`);

      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "GET",
        headers: {
          "Authorization": authHeader,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();

      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role); 
      localStorage.setItem("auth", authHeader); 

      if (data.role === "ADMIN") {
        navigate("/dashboard");
      } else {
        navigate("/worker/request");
      }

    } catch (err) {
      setError(err.message); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative" style={{ backgroundImage: "url('/loginemves.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="flex items-center justify-between max-w-6xl w-full px-16 py-14 border border-white/40 rounded-2xl backdrop-blur-sm shadow-[0_0_40px_rgba(255,255,255,0.15)]">
          <div className="flex-1 space-y-6">
            <h1 className="text-6xl font-extrabold leading-tight text-yellow-400 drop-shadow-xl">
              EMVES
              <span className="block text-gray-100 text-4xl font-semibold mt-2">Material & Equipment Management</span>
            </h1>
            <p className="text-lg text-gray-200 max-w-lg leading-relaxed drop-shadow-md">
              EMVES centralizes material requests, approvals, and inventory tracking to streamline your workflow.
            </p>
          </div>
          <div className="w-20"></div>
          <div className="flex-1 flex justify-end">
            <form
              onSubmit={handleLogin}
              className={`bg-white/55 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-md p-10 border border-white/40 space-y-6 transition-all duration-300 ${error ? 'border-red-400 animate-bounce' : ''}`}
            >
              <div className="text-center">
                <h2 className="text-3xl font-extrabold text-gray-800">Sign In</h2>
                <p className="text-sm text-gray-500 mt-1">Access your EMVES dashboard</p>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 p-3 rounded-xl flex items-center gap-3 text-red-900 font-bold text-sm">
                  <AlertCircle size={18} className="shrink-0 text-red-700" />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full border border-yellow-300 rounded-lg px-4 py-3 bg-white/90 text-gray-900 focus:ring-2 focus:ring-red-500 outline-none transition"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full border border-yellow-300 rounded-lg px-4 py-3 bg-white/90 text-gray-900 focus:ring-2 focus:ring-red-500 outline-none transition"
                  disabled={loading}
                />
              </div>

              <div className="space-y-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : "Login"}
                </button>

                {/* --- REGISTER BUTTON SECTION --- */}
                <div className="text-center">
                  <p className="text-sm text-gray-700">
                    Don't have an account?{" "}
                    <Link 
                      to="/register" 
                      className="text-red-700 font-bold hover:underline hover:text-red-800 transition-colors"
                    >
                      Register Now
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}