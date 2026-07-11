import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Eye, EyeOff, Lock, Mail, Loader2, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const AdminLogin: React.FC = () => {
  const { loginAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    const success = await loginAdmin(email, password, rememberMe);
    setIsLoading(false);
    
    if (success) {
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 shadow-xl rounded-2xl p-8 space-y-6">
        
        {/* Head branding */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm border border-emerald-100">
            <ShieldAlert size={24} />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-800">
            Graduates Admin Panel
          </h2>
          <p className="font-body text-xs text-slate-400">
            Please log in with your administrator credentials
          </p>
        </div>

        {/* Demo Credentials Tip */}
        <div className="bg-emerald-50/50 border border-emerald-100/80 rounded-xl p-3.5 text-xs text-emerald-800 space-y-1">
          <span className="font-semibold block text-emerald-950">🔑 Sandbox Login credentials:</span>
          <div>Email: <span className="font-mono bg-white/70 px-1 rounded">admin@graduates.com</span></div>
          <div>Password: <span className="font-mono bg-white/70 px-1 rounded">admin123</span></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-body">
          {/* Email field */}
          <div className="space-y-1.5">
            <Label htmlFor="admin-email" className="text-xs font-semibold text-slate-600">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@graduates.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 bg-slate-50/50 border-slate-200 focus-visible:ring-emerald-600 focus-visible:bg-white rounded-xl transition-all"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <Label htmlFor="admin-password" className="text-xs font-semibold text-slate-600">
                Password
              </Label>
              <button
                type="button"
                onClick={() => alert("Contact main system administrator to request password resets.")}
                className="text-[10px] text-emerald-600 hover:underline font-semibold"
                disabled={isLoading}
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 bg-slate-50/50 border-slate-200 focus-visible:ring-emerald-600 focus-visible:bg-white rounded-xl transition-all"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center gap-2 py-1">
            <input
              id="admin-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
              disabled={isLoading}
            />
            <Label htmlFor="admin-remember" className="text-xs text-slate-500 font-medium select-none cursor-pointer">
              Remember my session
            </Label>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-11 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl flex items-center justify-center shadow-md shadow-emerald-700/10 transition-all duration-300"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Validating Admin Key...
              </>
            ) : (
              "Log In to Console"
            )}
          </Button>
        </form>

        <div className="text-center pt-2">
          <button
            onClick={() => navigate("/")}
            className="text-xs text-slate-400 hover:text-slate-600 font-medium transition-colors"
          >
            ← Return to Customer Storefront
          </button>
        </div>

      </div>
    </div>
  );
};
