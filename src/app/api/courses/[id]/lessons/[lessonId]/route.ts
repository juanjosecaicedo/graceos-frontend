import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status";

import { courseLessonSchema } from "@/lib/validations";


export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string, lessonId: string }> }) {


  try {
    const body = await request.json();

    const p = await params
    const lessonId = Number(p.lessonId);
    return NextResponse.json({ message: 'Lección actualizada', data: {} }, { status: HTTP_STATUS.OK });
  } catch (e) {
    return handleApiError(e, "courses/[id]/lessons/[lessonId]")
  }
}
