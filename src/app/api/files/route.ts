import {type NextRequest, NextResponse} from "next/server"
import {fileQuerySchema} from "@/modules/storage-manager/validations/file"
import {FileService as service} from "@/modules/storage-manager/services/fileService"
import {HTTP_STATUS} from "@/lib/http-status"
import {requireApiAccess} from "@/lib/permissionManager"
import {s3, bucketName, buildObjectKey} from "@/lib/s3/client"
import {PutObjectCommand} from "@aws-sdk/client-s3"

/**
 * POST /api/files
 * Subir archivo directamente al servidor, subir a S3 y registrar en BD
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const form = await request.formData();
    const file = form.get('file');
    const folderIdRaw = form.get('folderId');
    const nameOverride = form.get('name');
    const ownerChurchId = form.get('ownerChurchId');

    if (!(file instanceof Blob)) {
      return NextResponse.json({error: 'Archivo no proporcionado (campo "file")'}, {status: HTTP_STATUS.BAD_REQUEST});
    }
    if (!folderIdRaw) {
      return NextResponse.json({error: 'folderId es requerido'}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const folderId = Number(folderIdRaw);
    if (!Number.isFinite(folderId)) {
      return NextResponse.json({error: 'folderId inválido'}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    if (!Number(ownerChurchId)) {
      return NextResponse.json({error: 'ownerChurchId inválido'}, {status: HTTP_STATUS.BAD_REQUEST});
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const originalName = (file as any).name || 'archivo';
    const fileType = file.type || 'application/octet-stream';
    const size = buffer.byteLength;
    const ext = originalName.includes('.') ? originalName.split('.').pop() as string : '';
    const baseName = (nameOverride?.toString()?.trim()) || originalName;

    // Generar key único dentro del bucket
    const key = buildObjectKey(originalName);

    // Subir a S3
    const putCmd = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: fileType,
      ContentLength: size,
    });
    await s3.send(putCmd);

    // Registrar en BD
    const payload = {
      name: baseName,
      originalName,
      url: key, // guardamos la key; la resolución pública puede hacerse aparte
      fileType,
      fileExtension: ext,
      size,
      folderId,
      ownerChurchId,
    } as any;

    const created = await service.store(payload, {request, userId: (auth as any).userId});

    return NextResponse.json({data: created}, {status: HTTP_STATUS.CREATED});
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/files
 * Get all files with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FILES");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url);

    const query = Object.fromEntries(searchParams.entries());
    const result = fileQuerySchema.safeParse(query);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, parentId, ownerChurchId} = result.data;

    let filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (parentId) filters.folderId = parentId;

    if (ownerChurchId) {
      filters.churchIds = [ownerChurchId]
    } else {
      const {filters: scopedFilters} = await service.withChurchScope(request, filters)
      filters = scopedFilters
    }

    const data = await service.index(page, perPage, filters);
    return NextResponse.json(data, {status: HTTP_STATUS.OK});
  } catch (e) {
    return NextResponse.json({
      error: "Internal server error",
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}
