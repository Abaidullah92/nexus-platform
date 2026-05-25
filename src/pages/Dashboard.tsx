import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_USERS, MOCK_MEETINGS, MOCK_TRANSACTIONS, MOCK_CONTACTS } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp, Calendar, FileText, CreditCard, Video,
  Clock, CheckCircle, XCircle, ArrowRight, Wallet, Activity
} from "lucide-react";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-500/15 text-amber-500",
    confirmed: "bg-green-500/15 text-green-500",
    declined: "bg-red-500/15 text-red-500",
    completed: "bg-green-500/15 text-green-500",
    failed: "bg-red-500/15 text-red-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
        map[status] || "bg-muted text-muted-foreground"
      }`}
    >
      {status === "pending" && <Clock className="w-2.5 h-2.5" />}
      {status === "confirmed" && <CheckCircle className="w-2.5 h-2.5" />}
      {status === "declined" && <XCircle className="w-2.5 h-2.5" />}
      {status}
    </span>
  );
}

export default function Dashboard() {
  const { role } = useAuth();
  const { user: clerkUser } = useUser();

  const firstName =
    clerkUser?.firstName ||
    clerkUser?.fullName?.split(" ")[0] ||
    clerkUser?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "there";

  const investorUser = MOCK_USERS.investor;
  const entrepreneurUser = MOCK_USERS.entrepreneur;

  const upcomingMeetings = MOCK_MEETINGS.filter((m) => m.status !== "declined").slice(0, 3);
  const recentTransactions = MOCK_TRANSACTIONS.slice(0, 4);
  const fundingPct = Math.round(
    (entrepreneurUser.fundingRaised / entrepreneurUser.fundingTarget) * 100
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {getGreeting()}, {firstName}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5 capitalize">{role} dashboard</p>
        </div>
        <Badge variant="secondary" className="capitalize text-sm px-3 py-1">
          {role}
        </Badge>
      </div>

      {role === "investor" ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Invested"
            value={formatCurrency(investorUser.totalInvested)}
            icon={TrendingUp}
            trend="+12.4%"
            positive
          />
          <StatCard
            title="Active Deals"
            value={String(investorUser.activeDeals)}
            icon={Activity}
            trend="+2 this month"
            positive
          />
          <StatCard
            title="Pending Meetings"
            value={String(investorUser.pendingMeetings)}
            icon={Calendar}
            trend="Next: Tomorrow"
          />
          <StatCard
            title="Wallet Balance"
            value={formatCurrency(investorUser.walletBalance)}
            icon={Wallet}
            trend="Available funds"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Funds Raised"
            value={formatCurrency(entrepreneurUser.fundingRaised)}
            icon={TrendingUp}
            trend={`${fundingPct}% of target`}
            positive
          />
          <StatCard
            title="Funding Target"
            value={formatCurrency(entrepreneurUser.fundingTarget)}
            icon={Activity}
            trend="Series A"
          />
          <StatCard
            title="Active Documents"
            value={String(entrepreneurUser.activeDocs)}
            icon={FileText}
            trend="2 awaiting review"
          />
          <StatCard
            title="Wallet Balance"
            value={formatCurrency(entrepreneurUser.walletBalance)}
            icon={Wallet}
            trend="Available funds"
          />
        </div>
      )}

      {role === "entrepreneur" && (
        <Card data-testid="card-funding-progress">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Funding Progress — Series A
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-foreground">
                {formatCurrency(entrepreneurUser.fundingRaised)} raised
              </span>
              <span className="text-muted-foreground">
                of {formatCurrency(entrepreneurUser.fundingTarget)}
              </span>
            </div>
            <Progress value={fundingPct} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {fundingPct}% complete —{" "}
              {formatCurrency(entrepreneurUser.fundingTarget - entrepreneurUser.fundingRaised)} remaining
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-meetings">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Upcoming Meetings</CardTitle>
            <Link href="/calendar">
              <Button variant="ghost" size="sm" className="text-xs text-primary gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingMeetings.map((m) => (
              <div
                key={m.id}
                data-testid={`meeting-${m.id}`}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors"
              >
                <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{m.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.attendee} · {m.date} at {m.time}
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {[
              { href: "/calendar", icon: Calendar, label: "Schedule Meeting" },
              { href: "/video-call", icon: Video, label: "Start Video Call" },
              { href: "/documents", icon: FileText, label: "Upload Document" },
              { href: "/payments", icon: CreditCard, label: "Send Payment" },
            ].map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href}>
                <div
                  data-testid={`quick-action-${label.toLowerCase().replace(/\s/g, "-")}`}
                  className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group"
                >
                  <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-sm font-medium text-foreground">{label}</span>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card data-testid="card-transactions">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Recent Transactions</CardTitle>
            <Link href="/payments">
              <Button variant="ghost" size="sm" className="text-xs text-primary gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransactions.map((t) => (
              <div
                key={t.id}
                data-testid={`transaction-${t.id}`}
                className="flex items-center gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    t.type === "deposit"
                      ? "bg-green-500/15"
                      : t.type === "withdrawal"
                      ? "bg-red-500/15"
                      : "bg-blue-500/15"
                  }`}
                >
                  <CreditCard
                    className={`w-4 h-4 ${
                      t.type === "deposit"
                        ? "text-green-500"
                        : t.type === "withdrawal"
                        ? "text-red-500"
                        : "text-blue-500"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground capitalize">{t.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.from} → {t.to}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      t.type === "deposit"
                        ? "text-green-500"
                        : t.type === "withdrawal"
                        ? "text-red-500"
                        : "text-foreground"
                    }`}
                  >
                    {t.type === "deposit" ? "+" : t.type === "withdrawal" ? "-" : ""}
                    {formatCurrency(t.amount)}
                  </p>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card data-testid="card-contacts">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Key Contacts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_CONTACTS.map((c) => (
              <div
                key={c.id}
                data-testid={`contact-${c.id}`}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {c.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.company}</p>
                </div>
                <Badge variant="secondary" className="capitalize text-xs">
                  {c.role}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  positive,
}: {
  title: string;
  value: string;
  icon: React.FC<{ className?: string }>;
  trend?: string;
  positive?: boolean;
}) {
  return (
    <Card data-testid={`stat-${title.toLowerCase().replace(/\s/g, "-")}`}>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              {title}
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        </div>
        {trend && (
          <p className={`text-xs mt-2 ${positive ? "text-green-500" : "text-muted-foreground"}`}>
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
