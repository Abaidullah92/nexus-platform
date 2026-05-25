import { useState, useRef, useCallback, useEffect } from "react";
import { MOCK_DOCUMENTS, Document } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Upload, FileText, Eye, Trash2, CheckSquare, Clock, FileCheck,
  X, RotateCcw, Pen, Download
} from "lucide-react";

const STATUS_STYLES: Record<string, { cls: string; label: string }> = {
  draft: { cls: "bg-muted text-muted-foreground", label: "Draft" },
  "in-review": { cls: "bg-amber-500/15 text-amber-500", label: "In Review" },
  signed: { cls: "bg-green-500/15 text-green-500", label: "Signed" },
};

type DocStatus = "draft" | "in-review" | "signed";

export default function Documents() {
  const { toast } = useToast();
  const [docs, setDocs] = useState<Document[]>(MOCK_DOCUMENTS);
  const [filter, setFilter] = useState<"all" | DocStatus>("all");
  const [selected, setSelected] = useState<Document | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [signed, setSigned] = useState<Set<string>>(new Set(
    MOCK_DOCUMENTS.filter(d => d.status === "signed").map(d => d.id)
  ));

  // Signature canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const getCanvasPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    lastPos.current = getCanvasPos(e);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !canvasRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d")!;
    const pos = getCanvasPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();
    lastPos.current = pos;
  };

  const stopDraw = () => { drawing.current = false; };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Clear canvas when doc changes
  useEffect(() => { clearCanvas(); }, [selected]);

  const handleSign = () => {
    if (!selected) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hasSignature = Array.from(data.data).some((v, i) => i % 4 === 3 && v > 0);
    if (!hasSignature) {
      toast({ title: "No signature", description: "Please draw your signature in the pad." });
      return;
    }
    setSigned(prev => new Set([...prev, selected.id]));
    setDocs(prev => prev.map(d => d.id === selected.id ? { ...d, status: "signed" } : d));
    setSelected(prev => prev ? { ...prev, status: "signed" } : prev);
    toast({ title: "Document signed", description: `${selected.name} has been signed successfully.` });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      const ext = file.name.split(".").pop()?.toUpperCase() as "PDF" | "DOC" | "DOCX";
      const newDoc: Document = {
        id: `d-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: (["PDF", "DOC", "DOCX"].includes(ext) ? ext : "PDF"),
        date: new Date().toISOString().split("T")[0],
        status: "draft",
        size: `${(file.size / 1024).toFixed(0)} KB`,
      };
      setDocs(prev => [newDoc, ...prev]);
      toast({ title: "Document uploaded", description: `${file.name} added as Draft.` });
    });
  }, [toast]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const ext = file.name.split(".").pop()?.toUpperCase() as "PDF" | "DOC" | "DOCX";
      const newDoc: Document = {
        id: `d-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: (["PDF", "DOC", "DOCX"].includes(ext) ? ext : "PDF"),
        date: new Date().toISOString().split("T")[0],
        status: "draft",
        size: `${(file.size / 1024).toFixed(0)} KB`,
      };
      setDocs(prev => [newDoc, ...prev]);
      toast({ title: "Document uploaded", description: `${file.name} added as Draft.` });
    });
  };

  const handleDelete = (id: string) => {
    setDocs(prev => prev.filter(d => d.id !== id));
    if (selected?.id === id) setSelected(null);
    toast({ title: "Document removed" });
  };

  const handleStatusChange = (id: string, status: DocStatus) => {
    setDocs(prev => prev.map(d => d.id === id ? { ...d, status } : d));
    setSelected(prev => prev?.id === id ? { ...prev, status } : prev);
    toast({ title: "Status updated", description: `Document moved to ${STATUS_STYLES[status].label}.` });
  };

  const filtered = filter === "all" ? docs : docs.filter(d => d.status === filter);

  return (
    <div className="flex h-full">
      {/* Left: List */}
      <div className={cn("flex flex-col", selected ? "w-full lg:w-2/5 border-r border-border" : "w-full")}>
        <div className="p-5 space-y-4">
          {/* Upload zone */}
          <div
            data-testid="drop-zone"
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer",
              isDragging
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">Drop files here or click to upload</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX supported</p>
            <input
              id="file-input"
              type="file"
              accept=".pdf,.doc,.docx"
              multiple
              className="hidden"
              onChange={handleFileInput}
            />
          </div>

          {/* Filter tabs */}
          <Tabs value={filter} onValueChange={v => setFilter(v as typeof filter)}>
            <TabsList className="w-full">
              <TabsTrigger value="all" className="flex-1" data-testid="tab-all">All ({docs.length})</TabsTrigger>
              <TabsTrigger value="draft" className="flex-1" data-testid="tab-draft">Draft</TabsTrigger>
              <TabsTrigger value="in-review" className="flex-1" data-testid="tab-in-review">In Review</TabsTrigger>
              <TabsTrigger value="signed" className="flex-1" data-testid="tab-signed">Signed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Document list */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No documents found</p>
            </div>
          )}
          {filtered.map(doc => (
            <div
              key={doc.id}
              data-testid={`document-${doc.id}`}
              className={cn(
                "flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer",
                selected?.id === doc.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-muted/40"
              )}
              onClick={() => setSelected(doc)}
            >
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                doc.status === "signed" ? "bg-green-500/15" : doc.status === "in-review" ? "bg-amber-500/15" : "bg-muted"
              )}>
                {doc.status === "signed" ? <FileCheck className="w-4 h-4 text-green-500" /> :
                  doc.status === "in-review" ? <Clock className="w-4 h-4 text-amber-500" /> :
                  <FileText className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                <p className="text-xs text-muted-foreground">{doc.size} · {doc.date}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge className={cn("text-xs", STATUS_STYLES[doc.status]?.cls)}>
                  {STATUS_STYLES[doc.status]?.label}
                </Badge>
                <button
                  data-testid={`button-delete-${doc.id}`}
                  onClick={e => { e.stopPropagation(); handleDelete(doc.id); }}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Preview pane */}
      {selected && (
        <div className="hidden lg:flex flex-col flex-1 bg-muted/20">
          {/* Preview header */}
          <div className="flex items-center gap-3 px-5 py-3 border-b border-border">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{selected.name}</p>
              <p className="text-xs text-muted-foreground">{selected.size} · Uploaded {selected.date}</p>
            </div>
            <div className="flex items-center gap-2">
              {selected.status !== "in-review" && selected.status !== "signed" && (
                <Button size="sm" variant="outline" className="h-7 text-xs"
                  onClick={() => handleStatusChange(selected.id, "in-review")}
                  data-testid="button-submit-review"
                >
                  Submit for Review
                </Button>
              )}
              <Button size="sm" variant="ghost" className="h-7 text-xs gap-1">
                <Download className="w-3.5 h-3.5" /> Download
              </Button>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mock PDF viewer */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 min-h-72 space-y-4">
                <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded w-3/4" />
                <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-full" />
                <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-5/6" />
                <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-4/5" />
                <div className="pt-2 space-y-2">
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-full" />
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-11/12" />
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-3/4" />
                </div>
                <div className="pt-4 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-slate-400" />
                  <p className="text-xs text-slate-400">Document preview — {selected.type} file</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Badge className={STATUS_STYLES[selected.status]?.cls}>
                    {STATUS_STYLES[selected.status]?.label}
                  </Badge>
                  <span className="text-xs text-slate-400">{selected.date}</span>
                </div>
              </div>
            </div>
          </div>

          {/* E-signature pad */}
          {selected.status !== "signed" && (
            <div className="border-t border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pen className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">E-Signature</span>
                </div>
                <button
                  data-testid="button-clear-signature"
                  onClick={clearCanvas}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Clear
                </button>
              </div>
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={540}
                  height={100}
                  data-testid="signature-canvas"
                  className="w-full h-24 border border-dashed border-border rounded-lg bg-muted/30 cursor-crosshair touch-none"
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={stopDraw}
                  onMouseLeave={stopDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={stopDraw}
                />
                <p className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground/40 pointer-events-none select-none">
                  Draw your signature here
                </p>
              </div>
              <div className="flex gap-3">
                <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                  onClick={handleSign}
                  data-testid="button-sign-document"
                >
                  <CheckSquare className="w-4 h-4" />
                  Sign Document
                </Button>
              </div>
            </div>
          )}

          {selected.status === "signed" && (
            <div className="border-t border-border p-5">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <FileCheck className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-green-500">Document Signed</p>
                  <p className="text-xs text-muted-foreground">This document has been signed and finalized.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
