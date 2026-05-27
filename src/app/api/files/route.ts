import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get('file') as File | null;
    const folder_id = form.get('folder_id');
    const owner_church_id = form.get('owner_church_id');

    const forwardForm = new FormData();
    if (file) forwardForm.append('file', file);
    if (folder_id !== null) forwardForm.append('folder_id', String(folder_id));
    if (owner_church_id !== null) forwardForm.append('owner_church_id', String(owner_church_id));

    const { data } = await api.post('/files', forwardForm, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params: Record<string, any> = {};
  if (searchParams.get('folder_id')) params.folder_id = searchParams.get('folder_id');
  if (searchParams.get('page')) params.page = searchParams.get('page');
  if (searchParams.get('per_page')) params.per_page = searchParams.get('per_page');
  if (searchParams.get('search')) params.search = searchParams.get('search');

  try {
    const { data } = await api.get('/files', { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 });
  }
}
