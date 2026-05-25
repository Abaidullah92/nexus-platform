export type Role = "investor" | "entrepreneur";

export interface Meeting {
  id: string;
  title: string;
  attendee: string;
  date: string;
  time: string;
  description: string;
  status: "pending" | "confirmed" | "declined";
}

export interface Document {
  id: string;
  name: string;
  type: "PDF" | "DOC" | "DOCX";
  date: string;
  status: "draft" | "in-review" | "signed";
  size: string;
}

export interface Transaction {
  id: string;
  date: string;
  from: string;
  to: string;
  amount: number;
  type: "deposit" | "withdrawal" | "transfer";
  status: "completed" | "pending" | "failed";
  note?: string;
}

export interface ChartDataPoint {
  month: string;
  deposits: number;
  withdrawals: number;
  transfers: number;
}

export const MOCK_USERS = {
  investor: {
    name: "Victoria Chen",
    email: "victoria@nexuscapital.com",
    role: "investor" as Role,
    avatar: "VC",
    walletBalance: 248500,
    totalInvested: 1250000,
    activeDeals: 7,
    pendingMeetings: 3,
  },
  entrepreneur: {
    name: "Alex Rivera",
    email: "alex@rivera-ventures.com",
    role: "entrepreneur" as Role,
    avatar: "AR",
    walletBalance: 24500,
    fundingTarget: 500000,
    fundingRaised: 312000,
    activeDocs: 4,
    upcomingMeetings: 2,
  },
};

export const MOCK_MEETINGS: Meeting[] = [
  {
    id: "m1",
    title: "Series A Term Sheet Discussion",
    attendee: "Alex Rivera",
    date: "2026-05-27",
    time: "10:00",
    description: "Review and negotiate the term sheet for Series A funding round.",
    status: "confirmed",
  },
  {
    id: "m2",
    title: "Product Demo & Due Diligence",
    attendee: "Marco Bianchi",
    date: "2026-05-28",
    time: "14:00",
    description: "Product walkthrough and technical due diligence review.",
    status: "pending",
  },
  {
    id: "m3",
    title: "Portfolio Review Q2",
    attendee: "Sarah Okonkwo",
    date: "2026-05-30",
    time: "09:30",
    description: "Quarterly review of portfolio company performance metrics.",
    status: "pending",
  },
  {
    id: "m4",
    title: "Seed Round Follow-Up",
    attendee: "James Tan",
    date: "2026-06-02",
    time: "11:00",
    description: "Follow-up discussion on seed round terms and cap table.",
    status: "declined",
  },
  {
    id: "m5",
    title: "Partnership Opportunity Explore",
    attendee: "Priya Sharma",
    date: "2026-06-04",
    time: "15:30",
    description: "Explore strategic partnership and co-investment opportunities.",
    status: "confirmed",
  },
];

export const MOCK_DOCUMENTS: Document[] = [
  {
    id: "d1",
    name: "Series_A_Term_Sheet_v3.pdf",
    type: "PDF",
    date: "2026-05-20",
    status: "in-review",
    size: "2.4 MB",
  },
  {
    id: "d2",
    name: "NDA_RiveraVentures_2026.pdf",
    type: "PDF",
    date: "2026-05-18",
    status: "signed",
    size: "890 KB",
  },
  {
    id: "d3",
    name: "Investment_Agreement_Draft.docx",
    type: "DOCX",
    date: "2026-05-22",
    status: "draft",
    size: "1.1 MB",
  },
  {
    id: "d4",
    name: "Due_Diligence_Report_Q2.pdf",
    type: "PDF",
    date: "2026-05-15",
    status: "signed",
    size: "5.7 MB",
  },
  {
    id: "d5",
    name: "Cap_Table_Updated_May2026.pdf",
    type: "PDF",
    date: "2026-05-24",
    status: "draft",
    size: "340 KB",
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    date: "2026-05-24",
    from: "Victoria Chen",
    to: "Alex Rivera",
    amount: 50000,
    type: "transfer",
    status: "completed",
    note: "Series A tranche 1",
  },
  {
    id: "t2",
    date: "2026-05-22",
    from: "Bank Account",
    to: "Nexus Wallet",
    amount: 100000,
    type: "deposit",
    status: "completed",
  },
  {
    id: "t3",
    date: "2026-05-20",
    from: "Nexus Wallet",
    to: "Bank Account",
    amount: 25000,
    type: "withdrawal",
    status: "completed",
  },
  {
    id: "t4",
    date: "2026-05-18",
    from: "Victoria Chen",
    to: "Marco Bianchi",
    amount: 30000,
    type: "transfer",
    status: "pending",
    note: "Seed round investment",
  },
  {
    id: "t5",
    date: "2026-05-15",
    from: "Bank Account",
    to: "Nexus Wallet",
    amount: 75000,
    type: "deposit",
    status: "completed",
  },
  {
    id: "t6",
    date: "2026-05-12",
    from: "Victoria Chen",
    to: "Priya Sharma",
    amount: 15000,
    type: "transfer",
    status: "failed",
    note: "Pre-seed bridge",
  },
  {
    id: "t7",
    date: "2026-05-10",
    from: "Nexus Wallet",
    to: "Bank Account",
    amount: 10000,
    type: "withdrawal",
    status: "completed",
  },
  {
    id: "t8",
    date: "2026-05-05",
    from: "Bank Account",
    to: "Nexus Wallet",
    amount: 200000,
    type: "deposit",
    status: "completed",
  },
];

export const MOCK_CHART_DATA: ChartDataPoint[] = [
  { month: "Dec", deposits: 80000, withdrawals: 20000, transfers: 35000 },
  { month: "Jan", deposits: 120000, withdrawals: 30000, transfers: 50000 },
  { month: "Feb", deposits: 95000, withdrawals: 45000, transfers: 25000 },
  { month: "Mar", deposits: 150000, withdrawals: 20000, transfers: 80000 },
  { month: "Apr", deposits: 110000, withdrawals: 35000, transfers: 45000 },
  { month: "May", deposits: 375000, withdrawals: 35000, transfers: 95000 },
];

export const MOCK_CONTACTS = [
  { id: "c1", name: "Alex Rivera", company: "Rivera Ventures", role: "entrepreneur", avatar: "AR" },
  { id: "c2", name: "Marco Bianchi", company: "BianchTech", role: "entrepreneur", avatar: "MB" },
  { id: "c3", name: "Sarah Okonkwo", company: "OkoHealth", role: "entrepreneur", avatar: "SO" },
  { id: "c4", name: "Priya Sharma", company: "Sharma AI", role: "entrepreneur", avatar: "PS" },
];
