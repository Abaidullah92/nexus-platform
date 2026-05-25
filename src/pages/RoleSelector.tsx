import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { TrendingUp, Lightbulb } from "lucide-react";

export default function RoleSelector() {
  const { setRole } = useAuth();
  const [, setLocation] = useLocation();

  function choose(role: "investor" | "entrepreneur") {
    setRole(role);
    setLocation("/dashboard");
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome to Nexus</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tell us how you'll be using the platform
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => choose("investor")}
            className="group relative flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 text-left transition-all hover:border-primary/60 hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 transition-colors">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-base">Investor</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Discover deals, manage your portfolio, and connect with entrepreneurs.
              </p>
            </div>
          </button>

          <button
            onClick={() => choose("entrepreneur")}
            className="group relative flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 text-left transition-all hover:border-primary/60 hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 transition-colors">
              <Lightbulb className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-base">Entrepreneur</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Raise funding, manage documents, and pitch to the right investors.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
