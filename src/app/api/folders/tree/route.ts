import {NextRequest, NextResponse} from 'next/server';
import {FolderService as service} from '@/modules/storage-manager/services/folderService';
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url);
    const flat = searchParams.get('flat') === 'true';
    if (flat) {
      const flatTree = await service.getFolderTree();
      return NextResponse.json({data: flatTree});
    }
    const tree = await service.getFolderTree();
    return NextResponse.json({data: tree});
  } catch (error) {
    console.error('Error al obtener el árbol de carpetas:', error);
    return NextResponse.json(
      {error: 'Error al obtener el árbol de carpetas'},
      {status: HTTP_STATUS.INTERNAL_SERVER_ERROR}
    );
  }
}