"use client";

import { useRef, useState } from "react";
import { FileText, Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PdfUploaderProps {
  onTextExtracted: (text: string, fileName: string) => void;
  currentFile?: string;
  onRemove?: () => void;
}

export default function PdfUploader({ onTextExtracted, currentFile, onRemove }: PdfUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("PDF 파일만 업로드 가능합니다.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/pdf", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      onTextExtracted(data.text, file.name);
      toast.success(`PDF 분석 완료 (${data.pages}페이지)`);
    } catch {
      toast.error("PDF 파일을 읽을 수 없습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (currentFile) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-violet-600/10 border border-violet-600/30">
        <FileText className="w-5 h-5 text-violet-400 flex-shrink-0" />
        <span className="text-sm text-foreground flex-1 truncate">{currentFile}</span>
        <button
          onClick={onRemove}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !isUploading && inputRef.current?.click()}
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-4 py-6 rounded-xl border-2 border-dashed cursor-pointer transition-all",
        isDragging
          ? "border-violet-500 bg-violet-600/10"
          : "border-border hover:border-violet-600/40 hover:bg-violet-600/5"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {isUploading ? (
        <>
          <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          <p className="text-sm text-muted-foreground">분석 중...</p>
        </>
      ) : (
        <>
          <Upload className="w-8 h-8 text-muted-foreground/60" />
          <p className="text-sm text-foreground font-medium">PDF 파일 업로드</p>
          <p className="text-xs text-muted-foreground">드래그하거나 클릭해서 선택 (최대 10MB)</p>
        </>
      )}
    </div>
  );
}
