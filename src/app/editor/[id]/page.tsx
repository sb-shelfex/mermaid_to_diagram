"use client";

import { useEffect, useState, useCallback, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { EditorLayout, downloadBlob } from "../page";

export default function EditDiagramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const svgRef = useRef<string>("");

  useEffect(() => {
    const fetchDiagram = async () => {
      const res = await fetch(`/api/diagrams/${id}`);
      if (!res.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const diagram = await res.json();
      setTitle(diagram.title);
      setDescription(diagram.description || "");
      setContent(diagram.content);
      setLoading(false);
    };
    fetchDiagram();
  }, [id]);

  const handleSvgReady = useCallback((svg: string) => {
    svgRef.current = svg;
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    await fetch(`/api/diagrams/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        content: content.trim(),
        description: description.trim() || null,
      }),
    });
    setSaving(false);
  };

  const handleExportSVG = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current], { type: "image/svg+xml" });
    downloadBlob(blob, `${title || "diagram"}.svg`);
  };

  const handleExportPNG = () => {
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

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-muted">Loading diagram...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-semibold">Diagram not found</h2>
        <button
          onClick={() => router.push("/")}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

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
      saveLabel="Update"
    />
  );
}
