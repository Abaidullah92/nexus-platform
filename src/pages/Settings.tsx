import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_USERS } from "@/lib/mock-data";
import { useTheme } from "@/lib/theme";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Shield, Bell, User, Moon, Sun, Check } from "lucide-react";

function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length === 0) return { score: 0, label: "", color: "" };
  if (score === 1) return { score: 1, label: "Weak", color: "bg-red-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Strong", color: "bg-blue-500" };
  return { score: 4, label: "Very Strong", color: "bg-green-500" };
}

export default function Settings() {
  const { role } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const user = role ? MOCK_USERS[role] : null;

  const [twoFA, setTwoFA] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [dealNotif, setDealNotif] = useState(true);
  const [meetingNotif, setMeetingNotif] = useState(true);
  const [newPass, setNewPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [confirmPass, setConfirmPass] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const strength = getStrength(newPass);

  const handleSaveProfile = () => {
    toast({ title: "Profile updated", description: "Your profile information has been saved." });
  };

  const handleChangePassword = () => {
    if (newPass.length < 6) {
      toast({ title: "Password too short", description: "Password must be at least 6 characters." });
      return;
    }
    if (newPass !== confirmPass) {
      toast({ title: "Passwords don't match", description: "Please ensure both passwords match." });
      return;
    }
    toast({ title: "Password changed", description: "Your password has been updated successfully." });
    setNewPass("");
    setConfirmPass("");
  };

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      {/* Profile */}
      <Card data-testid="card-profile">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="w-4 h-4 text-primary" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-xl font-bold">
              {user?.avatar}
            </div>
            <div>
              <p className="font-semibold text-foreground">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <Badge className="mt-1 capitalize" variant="secondary">{role}</Badge>
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                data-testid="input-profile-name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <Input
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-profile-email"
              />
            </div>
          </div>
          <Button onClick={handleSaveProfile} data-testid="button-save-profile">
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Security */}
      <Card data-testid="card-security">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="w-4 h-4 text-primary" />
            Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* 2FA toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Two-Factor Authentication</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add an extra layer of security to your account
              </p>
            </div>
            <Switch
              checked={twoFA}
              onCheckedChange={(v) => {
                setTwoFA(v);
                toast({ title: v ? "2FA enabled" : "2FA disabled" });
              }}
              data-testid="switch-2fa"
            />
          </div>
          {twoFA && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <p className="text-xs text-green-500">Two-factor authentication is active on your account</p>
            </div>
          )}

          <Separator />

          {/* Change password */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">Change Password</p>
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="New password"
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                  data-testid="input-new-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPass(p => !p)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPass && (
                <div className="space-y-1">
                  <div className="flex gap-1 h-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={cn("flex-1 rounded-full transition-all",
                        strength.score >= i ? strength.color : "bg-muted"
                      )} />
                    ))}
                  </div>
                  {strength.label && (
                    <p className={cn("text-xs",
                      strength.score >= 3 ? "text-green-500" : strength.score === 2 ? "text-amber-500" : "text-red-500"
                    )}>{strength.label}</p>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Confirm New Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPass}
                  onChange={e => setConfirmPass(e.target.value)}
                  data-testid="input-confirm-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirm(p => !p)}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPass && newPass !== confirmPass && (
                <p className="text-xs text-red-500">Passwords do not match</p>
              )}
            </div>
            <Button onClick={handleChangePassword} data-testid="button-change-password" variant="outline">
              Update Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card data-testid="card-notifications">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="w-4 h-4 text-primary" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { id: "email-notif", label: "Email Notifications", desc: "Receive updates and alerts via email", value: emailNotif, set: setEmailNotif },
            { id: "sms-notif", label: "SMS Notifications", desc: "Get text messages for critical alerts", value: smsNotif, set: setSmsNotif },
            { id: "deal-notif", label: "Deal Updates", desc: "Notify when deal status changes", value: dealNotif, set: setDealNotif },
            { id: "meeting-notif", label: "Meeting Reminders", desc: "Reminders before scheduled meetings", value: meetingNotif, set: setMeetingNotif },
          ].map(({ id, label, desc, value, set }) => (
            <div key={id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
              <Switch
                checked={value}
                onCheckedChange={v => { set(v); toast({ title: `${label} ${v ? "enabled" : "disabled"}` }); }}
                data-testid={`switch-${id}`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card data-testid="card-appearance">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            {theme === "dark" ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Dark Mode</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Currently using {theme} mode
              </p>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggleTheme}
              data-testid="switch-dark-mode"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
