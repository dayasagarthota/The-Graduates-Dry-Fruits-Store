import React, { useState } from "react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { User, Key, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const AdminProfile: React.FC = () => {
  const { adminUser, updateAdminProfile } = useAdminAuth();

  const [name, setName] = useState(adminUser?.name || "Bhaviri Ganesh");
  const [email, setEmail] = useState(adminUser?.email || "admin@graduates.com");
  const [mobile, setMobile] = useState("+91 8500293145");

  // Passwords
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setIsUpdating(true);
    try {
      await updateAdminProfile(name, email);
    } catch (err) {
      toast.error("Failed to update profile details");
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }

    setIsChangingPass(true);
    // Simulate server patch request
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsChangingPass(false);

    toast.success("Administrator credentials updated successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Admin Profile</h1>
        <p className="text-xs text-slate-400">Update console profile name, contacts, and sign-in keys</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-body">
        
        {/* Profile Card Summary */}
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-4 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-100 flex items-center justify-center text-2xl mx-auto shadow-sm">
            BG
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-800">{adminUser?.name || "Bhaviri Ganesh"}</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase">{adminUser?.role || "SUPER_ADMIN"}</span>
          </div>
          
          <div className="border-t border-slate-100 pt-4 text-left text-xs font-semibold text-slate-500 space-y-2">
            <div>Email: <span className="text-slate-800">{adminUser?.email || "admin@graduates.com"}</span></div>
            <div>Phone: <span className="text-slate-800">{mobile}</span></div>
            <div>Key Token: <span className="font-mono text-[10px] text-slate-400">ADM-001-ACTIVE</span></div>
          </div>
        </div>

        {/* Edit details form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* General Details */}
          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
              <h3 className="font-display text-sm font-bold text-slate-800 pb-2 border-b flex items-center gap-1.5">
                <User size={15} /> General Profile Details
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="prof-name" className="text-xs font-semibold text-slate-600">Full Name *</Label>
                  <Input
                    id="prof-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="prof-phone" className="text-xs font-semibold text-slate-600">Mobile Number *</Label>
                  <Input
                    id="prof-phone"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-mail" className="text-xs font-semibold text-slate-600">Admin Email Address *</Label>
                <Input
                  id="prof-mail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl h-10 px-5 text-xs shadow-md flex items-center gap-1.5"
                >
                  {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={14} />} Save Details
                </Button>
              </div>
            </form>
          </div>

          {/* Change Password form */}
          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
              <h3 className="font-display text-sm font-bold text-slate-800 pb-2 border-b flex items-center gap-1.5">
                <Key size={15} /> Change Access Password
              </h3>

              <div className="space-y-1.5">
                <Label htmlFor="pass-curr" className="text-xs font-semibold text-slate-600">Current Password *</Label>
                <Input
                  id="pass-curr"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="pass-new" className="text-xs font-semibold text-slate-600">New Password *</Label>
                  <Input
                    id="pass-new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="pass-conf" className="text-xs font-semibold text-slate-600">Confirm New Password *</Label>
                  <Input
                    id="pass-conf"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isChangingPass}
                  className="bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-xl h-10 px-5 text-xs shadow-md flex items-center gap-1.5"
                >
                  {isChangingPass ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={14} />} Update Password
                </Button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};
export default AdminProfile;
