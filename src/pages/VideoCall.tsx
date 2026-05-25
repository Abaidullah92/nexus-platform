import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_USERS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Phone, PhoneOff, Mic, MicOff, Video, VideoOff,
  Monitor, MonitorOff, MessageSquare, X, Send, Users
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

function formatTime(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function VideoCall() {
  const { role } = useAuth();
  const user = role ? MOCK_USERS[role] : null;

  const [callActive, setCallActive] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenShare, setScreenShare] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [chatMsg, setChatMsg] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "1", sender: "Alex Rivera", text: "Ready when you are!", time: "10:02" },
    { id: "2", sender: "Alex Rivera", text: "Can we discuss the term sheet today?", time: "10:03" },
  ]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (callActive) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsed(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callActive]);

  const handleSendChat = () => {
    if (!chatMsg.trim()) return;
    setMessages(prev => [...prev, {
      id: String(Date.now()),
      sender: user?.name || "You",
      text: chatMsg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
    setChatMsg("");
  };

  const remote = role === "investor" ? MOCK_USERS.entrepreneur : MOCK_USERS.investor;

  return (
    <div className="flex h-full bg-[#0a0d14]">
      {/* Main video area */}
      <div className="flex-1 flex flex-col relative">
        {/* Status bar */}
        {callActive && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
            <div className="flex items-center gap-2 bg-black/70 backdrop-blur rounded-full px-4 py-1.5">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-white text-sm font-medium">Call in progress — {formatTime(elapsed)}</span>
            </div>
          </div>
        )}

        {/* Screen share banner */}
        {screenShare && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-10">
            <Badge className="bg-blue-600 text-white px-4 py-1.5">
              <Monitor className="w-3.5 h-3.5 mr-2" />
              Screen sharing active
            </Badge>
          </div>
        )}

        {/* Remote video tile */}
        <div className="flex-1 relative">
          <div className={cn(
            "w-full h-full flex items-center justify-center transition-all",
            callActive
              ? "bg-gradient-to-br from-slate-800 via-slate-900 to-[#0a0d14]"
              : "bg-[#0a0d14]"
          )}>
            {callActive ? (
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-2xl">
                  {remote.avatar}
                </div>
                <p className="text-white text-lg font-medium">{remote.name}</p>
                <p className="text-slate-400 text-sm mt-1 capitalize">{remote.role === "investor" ? "Investor" : "Entrepreneur"}</p>
                {!camOn && (
                  <Badge className="mt-3 bg-red-500/20 text-red-400">Camera off</Badge>
                )}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
                  <Video className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-white text-xl font-semibold">Ready to connect</p>
                  <p className="text-slate-400 text-sm mt-1">Start a call with {remote.name}</p>
                </div>
                <Button
                  size="lg"
                  className="bg-green-600 hover:bg-green-700 text-white gap-2 px-8"
                  onClick={() => setCallActive(true)}
                  data-testid="button-start-call"
                >
                  <Phone className="w-5 h-5" />
                  Start Call
                </Button>
              </div>
            )}
          </div>

          {/* Participant label */}
          {callActive && (
            <div className="absolute bottom-4 left-4">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur rounded-lg px-3 py-1.5">
                <Users className="w-3.5 h-3.5 text-slate-300" />
                <span className="text-white text-sm">{remote.name}</span>
              </div>
            </div>
          )}
        </div>

        {/* Local video tile (pip) */}
        {callActive && (
          <div
            data-testid="local-video-tile"
            className="absolute top-4 right-4 w-44 h-32 rounded-xl overflow-hidden border-2 border-slate-600 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center shadow-2xl"
          >
            {camOn ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg mx-auto">
                  {user?.avatar}
                </div>
                <p className="text-white text-xs mt-1">{user?.name.split(" ")[0]}</p>
              </div>
            ) : (
              <div className="text-center">
                <VideoOff className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-slate-400 text-xs mt-1">Camera off</p>
              </div>
            )}
            <div className="absolute bottom-2 left-2 text-xs text-white/70">You</div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 py-6 bg-[#0d1117] border-t border-white/10">
          {callActive && (
            <>
              <ControlBtn
                active={micOn}
                onClick={() => setMicOn(p => !p)}
                icon={micOn ? Mic : MicOff}
                label={micOn ? "Mute" : "Unmute"}
                testId="button-toggle-mic"
              />
              <ControlBtn
                active={camOn}
                onClick={() => setCamOn(p => !p)}
                icon={camOn ? Video : VideoOff}
                label={camOn ? "Camera Off" : "Camera On"}
                testId="button-toggle-cam"
              />
              <ControlBtn
                active={screenShare}
                onClick={() => setScreenShare(p => !p)}
                icon={screenShare ? MonitorOff : Monitor}
                label="Screen Share"
                testId="button-screen-share"
                highlight
              />
              <ControlBtn
                active={chatOpen}
                onClick={() => setChatOpen(p => !p)}
                icon={MessageSquare}
                label="Chat"
                testId="button-toggle-chat"
                highlight
              />
              <button
                data-testid="button-end-call"
                onClick={() => { setCallActive(false); setScreenShare(false); setChatOpen(false); }}
                className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-colors shadow-lg"
              >
                <PhoneOff className="w-6 h-6 text-white" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Chat sidebar */}
      {chatOpen && callActive && (
        <div className="w-72 flex flex-col bg-[#0d1117] border-l border-white/10" data-testid="chat-sidebar">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="text-white font-medium text-sm">In-call Chat</span>
            <button onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div
                key={msg.id}
                data-testid={`chat-msg-${msg.id}`}
                className={cn("space-y-1", msg.sender === user?.name ? "items-end flex flex-col" : "")}
              >
                <p className="text-xs text-slate-400">{msg.sender} · {msg.time}</p>
                <div className={cn("px-3 py-2 rounded-lg text-sm max-w-[85%]",
                  msg.sender === user?.name
                    ? "bg-primary text-white self-end"
                    : "bg-slate-800 text-slate-100"
                )}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-white/10 flex gap-2">
            <Input
              value={chatMsg}
              onChange={e => setChatMsg(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSendChat()}
              placeholder="Message..."
              data-testid="input-chat-message"
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 text-sm"
            />
            <Button size="icon" onClick={handleSendChat} data-testid="button-send-chat" className="shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ControlBtn({ active, onClick, icon: Icon, label, testId, highlight }: {
  active: boolean;
  onClick: () => void;
  icon: React.FC<{ className?: string }>;
  label: string;
  testId: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        data-testid={testId}
        onClick={onClick}
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
          active
            ? highlight ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-700 hover:bg-slate-600"
            : "bg-red-900/60 hover:bg-red-900/80"
        )}
      >
        <Icon className="w-5 h-5 text-white" />
      </button>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}
