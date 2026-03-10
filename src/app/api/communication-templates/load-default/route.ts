import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {HTTP_STATUS} from "@/lib/http-status";
import {requireApiAccess} from "@/lib/permissionManager";
import {LoadDefaultTemplatesSchema} from "@/lib/zod-validations";
import {db} from "@/drizzle/db";
import {EMAIL_TEMPLATES} from "@/lib/email/default-email-templates";
import {communicationTemplates} from "@/drizzle/schema/communicationtemplates";

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMUNICATION_TEMPLATES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = LoadDefaultTemplatesSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const {churchId} = result.data;
    const transaction = await db.transaction(async (tx) => {
      EMAIL_TEMPLATES.map(async (template) => {
        await tx.insert(communicationTemplates).values({
          churchId: churchId,
          name: template.name,
          subject: template.subject,
          content: template.content,
          entityType: template.entityType,
          type: template.type,
        }).execute();
      })
    })

    return NextResponse.json({
      data: transaction,
      message: 'Plantillas cargadas correctamente',
    }, {
      status: HTTP_STATUS.CREATED,
    })

  } catch (e) {
    return handleApiError(e, "communication-templates/load-default")
  }
}