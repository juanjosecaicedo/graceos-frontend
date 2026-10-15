import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

type FileVisibilityResource = {
  id: number | string;
  attributes?: { church_id?: number };
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const { data } = await api.get('/file-visibilities', {
      params: { file_id: id, per_page: 100 },
    });

    const church_ids: number[] = ((data?.data ?? []) as FileVisibilityResource[]).map(
      (v) => v.attributes?.church_id
    ).filter((id): id is number => Boolean(id));

    return NextResponse.json({ data: church_ids });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const churchIds: number[] = Array.isArray(body?.churchIds) ? body.churchIds : [];

  try {
    // Get current visibility records to delete them
    const { data: currentData } = await api.get('/file-visibilities', {
      params: { file_id: id, per_page: 100 },
    });

    const current: FileVisibilityResource[] = currentData?.data ?? [];

    // Delete all current visibilities for this file
    await Promise.all(
      current.map((v) => api.delete(`/file-visibilities/${v.id}`))
    );

    // Bulk create new visibilities
    if (churchIds.length > 0) {
      const visibilities = churchIds.map((church_id) => ({
        file_id: Number(id),
        church_id,
      }));
      await api.post('/file-visibilities/bulk', { visibilities });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 });
  }
}
