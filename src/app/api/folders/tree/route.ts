import { NextResponse } from 'next/server';
import api from '@/lib/api';
import axios from 'axios';
import type { FolderTreFlat } from '@/modules/storage-manager/types/folders';

interface LaravelFolderItem {
  id: string;
  type: string;
  attributes: {
    name: string;
    color: string | null;
    parent_id: number | null;
    children: LaravelFolderItem[];
    created_at: string;
    updated_at: string;
  };
}

function flattenTree(items: LaravelFolderItem[], level = 0): FolderTreFlat[] {
  const result: FolderTreFlat[] = [];
  for (const item of items) {
    result.push({
      value: item.id,
      label: item.attributes.name,
      level,
      parent_id: item.attributes.parent_id,
      color: item.attributes.color,
    });
    if (item.attributes.children?.length) {
      result.push(...flattenTree(item.attributes.children, level + 1));
    }
  }
  return result;
}

export async function GET() {
  try {
    const { data } = await api.get('/folders/tree');
    const items: LaravelFolderItem[] = data?.data ?? [];
    return NextResponse.json({ data: flattenTree(items) });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json(
      { error: 'Error al obtener el árbol de carpetas' },
      { status: 500 }
    );
  }
}
