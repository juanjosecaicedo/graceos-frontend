import {NextRequest, NextResponse} from 'next/server';
import {db} from '@/drizzle/db';
import {folders} from '@/modules/storage-manager/db-schema/folders';
import {eq} from 'drizzle-orm';
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(
  request: NextRequest,
  {params}: { params: Promise<{ id: string }> }
) {
  try {

    const {id} = await params;
    const folderId = parseInt(id);
    const path = [];
    let currentId: number | null = folderId;

    while (currentId) {
      const folder: any = await db.query.folders.findFirst({
        where: eq(folders.id, currentId)
      });

      if (!folder) break;

      path.unshift({
        label: folder.name,
        href: `/storage-manager?id=${folder.id}`,
      });

      currentId = folder.parentId;
    }

    return NextResponse.json(path);
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      {status: HTTP_STATUS.INTERNAL_SERVER_ERROR}
    );
  }
}