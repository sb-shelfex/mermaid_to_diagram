"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface MermaidPreviewProps {
  code: string;
  onSvgReady?: (svg: string) => void;
}

export default function MermaidPreview({ code, onSvgReady }: MermaidPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const renderDiagram = useCallback(async () => {
    if (!containerRef.current || !code.trim()) {
      if (containerRef.current) containerRef.current.innerHTML = "";
      setError(null);
      return;
    }

    try {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({
        startOnLoad: false,
        theme: "default",
        securityLevel: "loose",
      });

      const id = `mermaid-${Date.now()}`;
      const { svg } = await mermaid.render(id, code.trim());
      if (containerRef.current) {
        containerRef.current.innerHTML = svg;
        setError(null);
        onSvgReady?.(svg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid Mermaid syntax");
      // Clean up any orphaned render elements
      const orphan = document.getElementById(`dmermaid-${Date.now()}`);
      orphan?.remove();
    }
  }, [code, onSvgReady]);

  useEffect(() => {
    const timer = setTimeout(renderDiagram, 300);
    return () => clearTimeout(timer);
  }, [renderDiagram]);

  return (
    <div className="relative h-full">
      {error && (
        <div className="absolute inset-x-0 top-0 z-10 rounded-lg bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}
      <div
        ref={containerRef}
        className="flex h-full items-center justify-center overflow-auto p-4 [&>svg]:max-w-full"
      />
      {!code.trim() && (
        <div className="absolute inset-0 flex items-center justify-center text-muted">
          Start typing Mermaid syntax to see a preview
        </div>
      )}
    </div>
  );
}
