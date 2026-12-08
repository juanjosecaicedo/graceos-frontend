import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import api, { getForwardHeaders } from "@/lib/api";
import axios from "axios";
import { churchHeader } from "@/lib/church-scope/server";

const LARAVEL_API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL || 'http://localhost/api/v1';

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get('file') as File | null;
    const folder_id = form.get('folder_id');
    const owner_church_id = form.get('owner_church_id');
    const root = form.get('root');

    const forwardForm = new FormData();
    if (file) forwardForm.append('file', file, file.name);
    if (folder_id !== null) forwardForm.append('folder_id', String(folder_id));
    if (owner_church_id !== null) forwardForm.append('owner_church_id', String(owner_church_id));
    if (root !== null) forwardForm.append('root', String(root));

    const session = await auth();
    const token = session?.user?.access_token;
    const forwardHeaders = await getForwardHeaders();

    const response = await fetch(`${LARAVEL_API_URL}/files`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...forwardHeaders,
        ...(await churchHeader('files')),
      },
      body: forwardForm,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.ok ? 201 : response.status });
  } catch (error) {
    console.error('[POST /api/files] Unexpected error:', error);
    return NextResponse.json({
      message: 'Internal server error',
      e: error instanceof Error ? { message: error.message, stack: error.stack } : String(error),
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params = Object.fromEntries(searchParams.entries());

  try {
    const { data } = await api.get('/files', { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
