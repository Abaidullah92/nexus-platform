import { useState } from "react";
import { MOCK_MEETINGS, Meeting } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Plus, CheckCircle, XCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-green-500/20 text-green-400 border-green-500/30",
  pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  declined: "bg-red-500/20 text-red-400 border-red-500/30",
};

const CONTACTS = ["Alex Rivera", "Marco Bianchi", "Sarah Okonkwo", "James Tan", "Priya Sharma", "Victoria Chen"];

export default function CalendarPage() {
  const { toast } = useToast();
  const [meetings, setMeetings] = useState<Meeting[]>(MOCK_MEETINGS);
  const [today] = useState(new Date(2026, 4, 25)); // May 25 2026
  const [current, setCurrent] = useState({ year: 2026, month: 4 });
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [addOpen, setAddOpen] = useState(false);
  const [detailMeeting, setDetailMeeting] = useState<Meeting | null>(null);
  const [newMeeting, setNewMeeting] = useState({ title: "", attendee: "", date: "", time: "", description: "" });
  const [formError, setFormError] = useState("");

  const daysInMonth = getDaysInMonth(current.year, current.month);
  const firstDay = getFirstDayOfMonth(current.year, current.month);

  const prevMonth = () => {
    setCurrent(c => {
      const m = c.month === 0 ? 11 : c.month - 1;
      const y = c.month === 0 ? c.year - 1 : c.year;
      return { year: y, month: m };
    });
  };
  const nextMonth = () => {
    setCurrent(c => {
      const m = c.month === 11 ? 0 : c.month + 1;
      const y = c.month === 11 ? c.year + 1 : c.year;
      return { year: y, month: m };
    });
  };

  const getMeetingsForDay = (day: number) => {
    const dateStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return meetings.filter(m => m.date === dateStr);
  };

  const handleAddMeeting = () => {
    if (!newMeeting.title || !newMeeting.attendee || !newMeeting.date || !newMeeting.time) {
      setFormError("Please fill in all required fields");
      return;
    }
    const m: Meeting = {
      id: `m-${Date.now()}`,
      ...newMeeting,
      status: "pending",
    };
    setMeetings(prev => [...prev, m]);
    setAddOpen(false);
    setNewMeeting({ title: "", attendee: "", date: "", time: "", description: "" });
    setFormError("");
    toast({ title: "Meeting request sent", description: `${m.title} has been scheduled.` });
  };

  const handleStatus = (id: string, status: "confirmed" | "declined") => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    setDetailMeeting(prev => prev?.id === id ? { ...prev, status } : prev);
    toast({
      title: status === "confirmed" ? "Meeting confirmed" : "Meeting declined",
      description: status === "confirmed" ? "The meeting has been added to your schedule." : "The meeting request has been declined.",
    });
  };

  const pendingMeetings = meetings.filter(m => m.status === "pending");
  const confirmedMeetings = meetings.filter(m => m.status === "confirmed");

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {(["month", "week", "day"] as const).map(v => (
            <button
              key={v}
              data-testid={`button-view-${v}`}
              onClick={() => setView(v)}
              className={cn("px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors",
                view === v ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >{v}</button>
          ))}
        </div>
        <Button onClick={() => setAddOpen(true)} data-testid="button-add-meeting" className="gap-2">
          <Plus className="w-4 h-4" /> Schedule Meeting
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Calendar grid */}
        <Card className="xl:col-span-3">
          <CardHeader className="flex flex-row items-center gap-4 pb-4">
            <button onClick={prevMonth} className="p-1 rounded hover:bg-muted" data-testid="button-prev-month">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-semibold flex-1 text-center">
              {MONTHS[current.month]} {current.year}
            </h2>
            <button onClick={nextMonth} className="p-1 rounded hover:bg-muted" data-testid="button-next-month">
              <ChevronRight className="w-4 h-4" />
            </button>
          </CardHeader>
          <CardContent>
            {view === "month" && (
              <>
                <div className="grid grid-cols-7 mb-2">
                  {DAYS.map(d => (
                    <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dayMeetings = getMeetingsForDay(day);
                    const isToday = day === today.getDate() && current.month === today.getMonth() && current.year === today.getFullYear();
                    return (
                      <div
                        key={day}
                        data-testid={`calendar-day-${day}`}
                        className={cn(
                          "min-h-[80px] p-1 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50",
                          isToday ? "border-primary bg-primary/5" : "border-transparent"
                        )}
                        onClick={() => {
                          const dateStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                          setNewMeeting(prev => ({ ...prev, date: dateStr }));
                          setAddOpen(true);
                        }}
                      >
                        <div className={cn("text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full",
                          isToday ? "bg-primary text-white" : "text-foreground"
                        )}>
                          {day}
                        </div>
                        <div className="space-y-0.5">
                          {dayMeetings.slice(0, 2).map(m => (
                            <div
                              key={m.id}
                              onClick={e => { e.stopPropagation(); setDetailMeeting(m); }}
                              className={cn("text-xs px-1.5 py-0.5 rounded truncate border cursor-pointer", STATUS_COLORS[m.status])}
                            >
                              {m.time} {m.title}
                            </div>
                          ))}
                          {dayMeetings.length > 2 && (
                            <div className="text-xs text-muted-foreground px-1">+{dayMeetings.length - 2} more</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {view !== "month" && (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                {view === "week" ? "Week" : "Day"} view — click on a day in month view to add meetings
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Pending */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Pending ({pendingMeetings.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingMeetings.length === 0 && (
                <p className="text-xs text-muted-foreground">No pending requests</p>
              )}
              {pendingMeetings.map(m => (
                <div key={m.id} data-testid={`pending-meeting-${m.id}`} className="space-y-2">
                  <div>
                    <p className="text-sm font-medium text-foreground line-clamp-1">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.attendee} · {m.date}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 h-7 text-xs text-green-500 border-green-500/30 hover:bg-green-500/10"
                      onClick={() => handleStatus(m.id, "confirmed")}
                      data-testid={`button-confirm-${m.id}`}
                    >
                      <CheckCircle className="w-3 h-3 mr-1" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 h-7 text-xs text-red-500 border-red-500/30 hover:bg-red-500/10"
                      onClick={() => handleStatus(m.id, "declined")}
                      data-testid={`button-decline-${m.id}`}
                    >
                      <XCircle className="w-3 h-3 mr-1" /> Decline
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Confirmed */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                Confirmed ({confirmedMeetings.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {confirmedMeetings.map(m => (
                <div key={m.id} data-testid={`confirmed-meeting-${m.id}`}
                  className="p-2 rounded-lg bg-green-500/10 border border-green-500/20 cursor-pointer hover:bg-green-500/15 transition-colors"
                  onClick={() => setDetailMeeting(m)}
                >
                  <p className="text-xs font-medium text-foreground line-clamp-1">{m.title}</p>
                  <p className="text-xs text-muted-foreground">{m.date} at {m.time}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add meeting dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Meeting Title *</Label>
              <Input placeholder="e.g. Series A Discussion"
                data-testid="input-meeting-title"
                value={newMeeting.title}
                onChange={e => setNewMeeting(p => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Attendee *</Label>
              <Select value={newMeeting.attendee} onValueChange={v => setNewMeeting(p => ({ ...p, attendee: v }))}>
                <SelectTrigger data-testid="select-attendee">
                  <SelectValue placeholder="Select attendee" />
                </SelectTrigger>
                <SelectContent>
                  {CONTACTS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input type="date"
                  data-testid="input-meeting-date"
                  value={newMeeting.date}
                  onChange={e => setNewMeeting(p => ({ ...p, date: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Time *</Label>
                <Input type="time"
                  data-testid="input-meeting-time"
                  value={newMeeting.time}
                  onChange={e => setNewMeeting(p => ({ ...p, time: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea placeholder="Add details about the meeting..."
                data-testid="input-meeting-desc"
                value={newMeeting.description}
                onChange={e => setNewMeeting(p => ({ ...p, description: e.target.value }))}
                rows={3}
              />
            </div>
            {formError && <p className="text-xs text-destructive">{formError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAddOpen(false); setFormError(""); }}>Cancel</Button>
            <Button onClick={handleAddMeeting} data-testid="button-save-meeting">Send Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Meeting detail dialog */}
      <Dialog open={!!detailMeeting} onOpenChange={() => setDetailMeeting(null)}>
        <DialogContent className="sm:max-w-md">
          {detailMeeting && (
            <>
              <DialogHeader>
                <DialogTitle>{detailMeeting.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="flex items-center gap-2">
                  <Badge className={cn("capitalize", STATUS_COLORS[detailMeeting.status])}>
                    {detailMeeting.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Attendee</p>
                    <p className="font-medium">{detailMeeting.attendee}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Date & Time</p>
                    <p className="font-medium">{detailMeeting.date} at {detailMeeting.time}</p>
                  </div>
                </div>
                {detailMeeting.description && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Description</p>
                    <p className="text-sm text-foreground">{detailMeeting.description}</p>
                  </div>
                )}
                {detailMeeting.status === "pending" && (
                  <div className="flex gap-3 pt-2">
                    <Button className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleStatus(detailMeeting.id, "confirmed")}
                      data-testid="button-detail-confirm"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" /> Accept
                    </Button>
                    <Button variant="outline" className="flex-1 text-red-500 border-red-500/30 hover:bg-red-500/10"
                      onClick={() => handleStatus(detailMeeting.id, "declined")}
                      data-testid="button-detail-decline"
                    >
                      <XCircle className="w-4 h-4 mr-2" /> Decline
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
