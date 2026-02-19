"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import MermaidPreview from "@/components/MermaidPreview";

const DEFAULT_CONTENT = `graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do Something]
    B -->|No| D[Do Something Else]
    C --> E[End]
    D --> E`;

export default function NewEditorPage() {
  const router = useRouter();
  const [title, setTitle] = useState("Untitled Diagram");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [saving, setSaving] = useState(false);
  const svgRef = useRef<string>("");

  const handleSvgReady = useCallback((svg: string) => {
    svgRef.current = svg;
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    const res = await fetch("/api/diagrams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        content: content.trim(),
        description: description.trim() || null,
      }),
    });
    const diagram = await res.json();
    setSaving(false);
    if (res.ok) {
      router.push(`/editor/${diagram.id}`);
    }
  };

  const handleExportSVG = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current], { type: "image/svg+xml" });
    downloadBlob(blob, `${title || "diagram"}.svg`);
  };

  const handleExportPNG = async () => {
    if (!svgRef.current) return;
    const svgBlob = new Blob([svgRef.current], { type: "image/svg+xml" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, `${title || "diagram"}.png`);
      }, "image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <EditorLayout
      title={title}
      description={description}
      content={content}
      saving={saving}
      onTitleChange={setTitle}
      onDescriptionChange={setDescription}
      onContentChange={setContent}
      onSave={handleSave}
      onExportSVG={handleExportSVG}
      onExportPNG={handleExportPNG}
      onSvgReady={handleSvgReady}
      saveLabel="Save"
    />
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function EditorLayout({
  title,
  description,
  content,
  saving,
  onTitleChange,
  onDescriptionChange,
  onContentChange,
  onSave,
  onExportSVG,
  onExportPNG,
  onSvgReady,
  saveLabel,
}: {
  title: string;
  description: string;
  content: string;
  saving: boolean;
  onTitleChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onContentChange: (v: string) => void;
  onSave: () => void;
  onExportSVG: () => void;
  onExportPNG: () => void;
  onSvgReady: (svg: string) => void;
  saveLabel: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Header bar */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-muted">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            placeholder="Diagram title"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-muted">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            placeholder="Short description"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={onExportSVG}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-border"
          >
            SVG
          </button>
          <button
            onClick={onExportPNG}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-border"
          >
            PNG
          </button>
          <button
            onClick={onSave}
            disabled={saving || !title.trim() || !content.trim()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {saving ? "Saving..." : saveLabel}
          </button>
        </div>
      </div>

      {/* Editor + Preview */}
      <div className="grid min-h-[calc(100vh-220px)] gap-4 lg:grid-cols-2">
        <div className="flex flex-col">
          <label className="mb-1 text-xs font-medium text-muted">
            Mermaid Code
          </label>
          <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            className="flex-1 resize-none rounded-xl border border-border bg-card p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
            placeholder="Enter Mermaid diagram syntax..."
            spellCheck={false}
          />
        </div>
        <div className="flex flex-col">
          <label className="mb-1 text-xs font-medium text-muted">
            Preview
          </label>
          <div className="flex-1 rounded-xl border border-border bg-white">
            <MermaidPreview code={content} onSvgReady={onSvgReady} />
          </div>
        </div>
      </div>
    </div>
  );
}

export { EditorLayout, downloadBlob };
