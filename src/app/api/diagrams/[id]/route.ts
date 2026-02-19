import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const diagram = await prisma.diagram.findUnique({ where: { id } });

  if (!diagram) {
    return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
  }

  return NextResponse.json(diagram);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { title, content, description } = body;

  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.diagram.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
  }

  const diagram = await prisma.diagram.update({
    where: { id },
    data: { title, content, description },
  });

  return NextResponse.json(diagram);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const existing = await prisma.diagram.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
  }

  await prisma.diagram.delete({ where: { id } });

  return NextResponse.json({ message: "Diagram deleted" });
}
