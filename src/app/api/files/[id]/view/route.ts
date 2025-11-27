import { NextRequest, NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/permissionManager";
import { FileService as service } from "@/modules/storage-manager/services/fileService";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3, bucketName } from "@/lib/s3/client";
import { HTTP_STATUS } from "@/lib/http-status";
import { FileVisibilityService } from "@/modules/storage-manager/services/fileVisibilityService";
import { db } from "@/drizzle/db";
import { userChurches } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * GET /api/files/[id]/view
 * Redirects to a short-lived signed URL for inline viewing (preview) in the browser
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const { id: idParam } = await params;
    const id = Number(idParam);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: HTTP_STATUS.BAD_REQUEST });
    }

    const data = await service.show(id);
    const file = data?.[0];
    if (!file) {
      return NextResponse.json({ error: "Archivo no encontrado" }, { status: HTTP_STATUS.NOT_FOUND });
    }

    // Enforce visibility similarly to download
    const allowedChurchIds = await FileVisibilityService.listChurchIdsByFile(id);
    if (allowedChurchIds.length > 0) {
      const uid = (auth as any).userId as number;
      const links = await db.query.userChurches.findMany({
        where: eq(userChurches.userId, uid),
      }
      );
      const userChurchIds = links.map(l => l.churchId).filter((v): v is number => typeof v === 'number');
      const intersection = userChurchIds.filter(c => allowedChurchIds.includes(c));
      if (intersection.length === 0) {
        return NextResponse.json({ error: "No autorizado para ver este archivo" }, { status: HTTP_STATUS.FORBIDDEN });
      }
    }

    const key: string = (file as any).url;

    const cmd = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
      // No ContentDisposition here to allow browser to decide inline based on Content-Type
    });

    const url = await getSignedUrl(s3, cmd, { expiresIn: 60 });
    return NextResponse.redirect(url, { status: 302 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({
      error: "Internal server error",
      details: message
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}
