import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors

    // 1. Basic Validation
    if (!username.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      // 2. API Call to Spring Boot
      const response = await fetch("http://localhost:8080/worker/register/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
          confirmPassword: confirmPassword,
        }),
      });

      if (!response.ok) {
        // Capture specific error message from backend
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Registration failed. Username might be taken.");
      }

      // 3. Success Handling
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative"
      style={{
        backgroundImage: "url('/loginemves.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>

      {/* Main Container */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="flex flex-col lg:flex-row items-center justify-between max-w-6xl w-full px-8 lg:px-16 py-14 border border-white/40 rounded-2xl backdrop-blur-sm shadow-[0_0_40px_rgba(255,255,255,0.15)]">
          
          {/* LEFT SIDE: Branding & Info */}
          <div className="flex-1 space-y-6 text-center lg:text-left mb-10 lg:mb-0">
            <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight text-yellow-400 drop-shadow-xl">
              EMVES
              <span className="block text-gray-100 text-3xl lg:text-4xl font-semibold mt-2">
                Join the Network
              </span>
            </h1>

            <p className="text-lg text-gray-200 max-w-lg leading-relaxed drop-shadow-md mx-auto lg:mx-0">
              Create your worker account to streamline material requests, 
              track inventory in real-time, and manage your workflow efficiently.
            </p>

            <ul className="hidden lg:block space-y-3 text-gray-200 text-base">
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-yellow-400" />
                Real-time material request tracking
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-yellow-400" />
                Access to equipment catalogs
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-yellow-400" />
                Secure data management
              </li>
            </ul>
          </div>

          <div className="hidden lg:block w-20"></div>

          {/* RIGHT SIDE: Register Form */}
          <div className="flex-1 flex justify-end w-full max-w-md">
            <form
              onSubmit={handleRegister}
              className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl w-full p-8 lg:p-10 border border-white/40 space-y-5"
            >
              <div className="text-center mb-2">
                <h2 className="text-3xl font-extrabold text-gray-800">Registration</h2>
                <p className="text-sm text-gray-500 mt-1">Worker Account Setup</p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3 animate-shake">
                  <AlertCircle size={20} className="shrink-0" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}

              {/* Success Alert */}
              {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex items-center gap-3">
                  <CheckCircle2 size={20} className="shrink-0" />
                  <span className="text-sm font-medium">Success! Redirecting to login...</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Username Input */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose a username"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-red-500 outline-none transition"
                    disabled={loading || success}
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-red-500 outline-none transition"
                    disabled={loading || success}
                  />
                </div>

                {/* Confirm Password Input */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Verify password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-red-500 outline-none transition"
                    disabled={loading || success}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg disabled:bg-gray-400"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Create Account"}
              </button>

              <div className="text-center pt-2">
                <p className="text-sm text-gray-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="text-red-600 font-bold hover:underline"
                  >
                    Log In
                  </button>
                </p>
                <p className="text-[10px] text-gray-400 mt-4 uppercase tracking-widest">
                  © {new Date().getFullYear()} EMVES System
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}