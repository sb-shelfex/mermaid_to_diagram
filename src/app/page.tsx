"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Diagram {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse {
  diagrams: Diagram[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<PaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchDiagrams = async (page = 1) => {
    setLoading(true);
    const res = await fetch(`/api/diagrams?page=${page}&limit=12`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  };

  useEffect(() => {
    fetchDiagrams();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    setDeleting(id);
    await fetch(`/api/diagrams/${id}`, { method: "DELETE" });
    setDeleting(null);
    fetchDiagrams(data?.pagination.page);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-muted">Loading diagrams...</div>
      </div>
    );
  }

  if (!data || data.diagrams.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="text-6xl">&#128202;</div>
        <h2 className="text-xl font-semibold">No diagrams yet</h2>
        <p className="text-muted">Create your first Mermaid diagram to get started.</p>
        <Link
          href="/editor"
          className="rounded-lg bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Create Diagram
        </Link>
      </div>
    );
  }

  const { diagrams, pagination } = data;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Diagrams</h1>
        <span className="text-sm text-muted">
          {pagination.total} diagram{pagination.total !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {diagrams.map((diagram) => (
          <div
            key={diagram.id}
            className="group relative rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
          >
            <div
              className="cursor-pointer"
              onClick={() => router.push(`/editor/${diagram.id}`)}
            >
              <h3 className="mb-1 font-semibold text-foreground truncate">
                {diagram.title}
              </h3>
              {diagram.description && (
                <p className="mb-3 text-sm text-muted line-clamp-2">
                  {diagram.description}
                </p>
              )}
              <p className="text-xs text-muted">
                Updated {formatDate(diagram.updatedAt)}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(diagram.id, diagram.title);
              }}
              disabled={deleting === diagram.id}
              className="absolute right-3 top-3 rounded-md p-1.5 text-muted opacity-0 transition-all hover:bg-danger/10 hover:text-danger group-hover:opacity-100 disabled:opacity-50"
              title="Delete diagram"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
            (page) => (
              <button
                key={page}
                onClick={() => fetchDiagrams(page)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  page === pagination.page
                    ? "bg-primary text-white"
                    : "text-muted hover:bg-border"
                }`}
              >
                {page}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
