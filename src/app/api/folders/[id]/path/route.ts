import { NextRequest, NextResponse } from 'next/server';
import api from '@/lib/api';
import axios from 'axios';

interface FolderResource {
  id: string;
  type: string;
  attributes: {
    name: string;
    parent_id: number | null;
  };
}

async function fetchFolder(id: string | number): Promise<FolderResource | null> {
  try {
    const { data } = await api.get(`/folders/${id}`);
    return data?.data ?? null;
  } catch {
    return null;
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const path: { label: string; href: string }[] = [];
    let currentId: string | number | null = id;

    while (currentId) {
      const folder = await fetchFolder(currentId);
      if (!folder) break;

      path.unshift({
        label: folder.attributes.name,
        href: `/storage-manager?id=${folder.id}`,
      });

      currentId = folder.attributes.parent_id;
    }

    return NextResponse.json(path);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
