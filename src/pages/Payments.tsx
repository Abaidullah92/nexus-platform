import { useState } from "react";
import { MOCK_TRANSACTIONS, MOCK_CHART_DATA, MOCK_CONTACTS, Transaction } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_USERS } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Wallet, CheckCircle, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

const STATUS_MAP: Record<string, { cls: string; icon: React.FC<{ className?: string }> }> = {
  completed: { cls: "bg-green-500/15 text-green-500", icon: CheckCircle },
  pending: { cls: "bg-amber-500/15 text-amber-500", icon: Clock },
  failed: { cls: "bg-red-500/15 text-red-500", icon: XCircle },
};

const TYPE_MAP: Record<string, { cls: string; icon: React.FC<{ className?: string }>; sign: string }> = {
  deposit: { cls: "text-green-500", icon: ArrowDownLeft, sign: "+" },
  withdrawal: { cls: "text-red-500", icon: ArrowUpRight, sign: "-" },
  transfer: { cls: "text-blue-500", icon: ArrowLeftRight, sign: "" },
};

type ModalType = "deposit" | "withdraw" | "transfer" | null;

export default function Payments() {
  const { role } = useAuth();
  const user = role ? MOCK_USERS[role] : null;
  const { toast } = useToast();

  const [balance, setBalance] = useState(user?.walletBalance || 24500);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [modal, setModal] = useState<ModalType>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [recipient, setRecipient] = useState("");
  const [success, setSuccess] = useState(false);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterType, setFilterType] = useState<"all" | "deposit" | "withdrawal" | "transfer">("all");

  const closeModal = () => {
    setModal(null);
    setAmount("");
    setNote("");
    setRecipient("");
    setSuccess(false);
  };

  const handleAction = () => {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      toast({ title: "Invalid amount", description: "Please enter a valid amount greater than 0." });
      return;
    }
    if ((modal === "withdraw" || modal === "transfer") && amt > balance) {
      toast({ title: "Insufficient funds", description: "Amount exceeds your wallet balance." });
      return;
    }
    if (modal === "transfer" && !recipient) {
      toast({ title: "Select recipient", description: "Please choose who to send funds to." });
      return;
    }

    const newTx: Transaction = {
      id: `t-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      from: modal === "deposit" ? "Bank Account" : user?.name || "You",
      to: modal === "deposit" ? "Nexus Wallet" : modal === "withdraw" ? "Bank Account" : recipient,
      amount: amt,
      type: modal === "deposit" ? "deposit" : modal === "withdraw" ? "withdrawal" : "transfer",
      status: "completed",
      note: note || undefined,
    };

    if (modal === "deposit") setBalance(b => b + amt);
    else setBalance(b => b - amt);

    setTransactions(prev => [newTx, ...prev]);
    setSuccess(true);
  };

  const filtered = transactions.filter(t => filterType === "all" || t.type === filterType);
  const sorted = [...filtered].sort((a, b) => {
    const da = new Date(a.date).getTime();
    const db = new Date(b.date).getTime();
    return sortDir === "desc" ? db - da : da - db;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Wallet card */}
      <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20" data-testid="card-wallet">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" /> Nexus Wallet
              </p>
              <p className="text-4xl font-bold text-foreground mt-2" data-testid="text-balance">
                {formatCurrency(balance)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Available balance · {user?.name}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button
              className="gap-2 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => setModal("deposit")}
              data-testid="button-deposit"
            >
              <ArrowDownLeft className="w-4 h-4" /> Deposit
            </Button>
            <Button
              variant="outline"
              className="gap-2 border-red-500/30 text-red-500 hover:bg-red-500/10"
              onClick={() => setModal("withdraw")}
              data-testid="button-withdraw"
            >
              <ArrowUpRight className="w-4 h-4" /> Withdraw
            </Button>
            <Button
              variant="outline"
              className="gap-2 border-blue-500/30 text-blue-500 hover:bg-blue-500/10"
              onClick={() => setModal("transfer")}
              data-testid="button-transfer"
            >
              <ArrowLeftRight className="w-4 h-4" /> Transfer / Fund Deal
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <Card data-testid="card-chart">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Monthly Transaction Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_CHART_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
                formatter={(v: number) => [formatCurrency(v)]}
              />
              <Bar dataKey="deposits" fill="hsl(142 76% 36%)" radius={[3, 3, 0, 0]} name="Deposits" />
              <Bar dataKey="withdrawals" fill="hsl(0 84% 60%)" radius={[3, 3, 0, 0]} name="Withdrawals" />
              <Bar dataKey="transfers" fill="hsl(221 83% 58%)" radius={[3, 3, 0, 0]} name="Transfers" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            {[{ color: "bg-green-600", label: "Deposits" }, { color: "bg-red-500", label: "Withdrawals" }, { color: "bg-primary", label: "Transfers" }].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-sm ${color}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transaction history */}
      <Card data-testid="card-transaction-history">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">Transaction History</CardTitle>
          <div className="flex gap-2 items-center">
            <Select value={filterType} onValueChange={v => setFilterType(v as typeof filterType)}>
              <SelectTrigger className="h-8 text-xs w-32" data-testid="select-filter-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="deposit">Deposits</SelectItem>
                <SelectItem value="withdrawal">Withdrawals</SelectItem>
                <SelectItem value="transfer">Transfers</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th
                    className="text-left py-2 text-xs text-muted-foreground font-medium cursor-pointer hover:text-foreground"
                    onClick={() => setSortDir(d => d === "desc" ? "asc" : "desc")}
                    data-testid="th-date"
                  >
                    Date {sortDir === "desc" ? "↓" : "↑"}
                  </th>
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">From</th>
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">To</th>
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">Type</th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">Amount</th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map(tx => {
                  const typeInfo = TYPE_MAP[tx.type];
                  const statusInfo = STATUS_MAP[tx.status];
                  const StatusIcon = statusInfo.icon;
                  const TypeIcon = typeInfo.icon;
                  return (
                    <tr key={tx.id} data-testid={`transaction-row-${tx.id}`} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 text-xs text-muted-foreground">{tx.date}</td>
                      <td className="py-3 text-xs text-foreground max-w-24 truncate">{tx.from}</td>
                      <td className="py-3 text-xs text-foreground max-w-24 truncate">{tx.to}</td>
                      <td className="py-3">
                        <span className={cn("flex items-center gap-1 text-xs capitalize w-fit", typeInfo.cls)}>
                          <TypeIcon className="w-3 h-3" />
                          {tx.type}
                        </span>
                      </td>
                      <td className={cn("py-3 text-right text-sm font-semibold", typeInfo.cls)}>
                        {typeInfo.sign}{formatCurrency(tx.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full capitalize font-medium", statusInfo.cls)}>
                          <StatusIcon className="w-2.5 h-2.5" />
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      <Dialog open={!!modal} onOpenChange={() => closeModal()}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {modal === "deposit" ? "Deposit Funds" : modal === "withdraw" ? "Withdraw Funds" : "Transfer / Fund Deal"}
            </DialogTitle>
          </DialogHeader>
          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-green-500/15 flex items-center justify-center mx-auto">
                <CheckCircle className="w-7 h-7 text-green-500" />
              </div>
              <p className="text-lg font-semibold text-foreground">
                {modal === "deposit" ? "Funds Deposited!" : modal === "withdraw" ? "Withdrawal Initiated!" : "Deal Funded!"}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(parseFloat(amount) || 0)} has been {modal === "deposit" ? "added to" : modal === "withdraw" ? "withdrawn from" : "sent from"} your wallet.
              </p>
              <Button className="w-full mt-2" onClick={closeModal} data-testid="button-done">Done</Button>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                {modal === "transfer" && (
                  <div className="space-y-1.5">
                    <Label>Recipient *</Label>
                    <Select value={recipient} onValueChange={setRecipient}>
                      <SelectTrigger data-testid="select-recipient">
                        <SelectValue placeholder="Select recipient" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOCK_CONTACTS.map(c => (
                          <SelectItem key={c.id} value={c.name}>{c.name} — {c.company}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Amount (USD) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <Input
                      type="number"
                      min="1"
                      placeholder="0.00"
                      data-testid="input-amount"
                      className="pl-7"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                    />
                  </div>
                  {(modal === "withdraw" || modal === "transfer") && (
                    <p className="text-xs text-muted-foreground">Available: {formatCurrency(balance)}</p>
                  )}
                </div>
                {modal === "transfer" && (
                  <div className="space-y-1.5">
                    <Label>Note (optional)</Label>
                    <Textarea
                      placeholder="e.g. Series A tranche 1"
                      data-testid="input-note"
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      rows={2}
                    />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={closeModal}>Cancel</Button>
                <Button
                  onClick={handleAction}
                  data-testid="button-confirm-action"
                  className={
                    modal === "deposit" ? "bg-green-600 hover:bg-green-700" :
                    modal === "withdraw" ? "bg-red-600 hover:bg-red-700" :
                    ""
                  }
                >
                  {modal === "deposit" ? "Deposit" : modal === "withdraw" ? "Withdraw" : "Send Funds"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
