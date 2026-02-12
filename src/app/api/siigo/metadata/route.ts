import { type NextRequest, NextResponse } from "next/server"
import { siigoClient } from "@/modules/invoices/services/siigoClient"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/siigo/metadata
 * Fetch metadata from Siigo API (document types, users, taxes, payment types)
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FINANCES");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "document-types" | "users" | "taxes" | "payment-types" | "id-types" | "items" | "cost-centers";
    const docType = searchParams.get("docType") as "FV" | "FC" | "RC" | undefined;
    const documentId = searchParams.get("documentId");

    await siigoClient.initialize();
    const isConfigured = await siigoClient.isConfigured();

    if (!isConfigured) {
      return NextResponse.json({
        error: "Siigo is not configured. Please set username and access key first.",
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    let data: any[] = [];

    switch (type) {
      case "document-types":
        data = await siigoClient.getDocumentTypes(docType);
        break;
      case "users":
        data = await siigoClient.getUsers();
        break;
      case "taxes":
        data = await siigoClient.getTaxes();
        break;
      case "payment-types":
        if (!documentId) {
          return NextResponse.json({ error: "documentId is required for payment-types" }, { status: HTTP_STATUS.BAD_REQUEST });
        }
        console.log("documentId", documentId);
        data = await siigoClient.getPaymentTypes(documentId);
        break;
      case "id-types":
        data = await siigoClient.getIdentifications();
        break;
      case "items":
        const itemsResponse = await siigoClient.getItems();
        data = itemsResponse.results;
        break;
      case "cost-centers":
        data = await siigoClient.getCostCenters();
        break;
      default:
        // Returns all essential metadata if no type specified
        // We use catch for each request to make it resilient (e.g. if products module is not available)
        const [docTypes, users, taxes, idTypes, itemsResponseBulk, costCenters] = await Promise.all([
          siigoClient.getDocumentTypes().catch(e => ({ error: e.message, data: [] })),
          siigoClient.getUsers().catch(e => ({ error: e.message, data: [] })),
          siigoClient.getTaxes().catch(e => ({ error: e.message, data: [] })),
          siigoClient.getIdentifications().catch(e => ({ error: e.message, data: [] })),
          siigoClient.getItems().catch(e => ({ error: e.message, data: { results: [], total: 0 } })),
          siigoClient.getCostCenters().catch(e => ({ error: e.message, data: [] }))
        ]);

        return NextResponse.json({
          documentTypes: Array.isArray(docTypes) ? docTypes : docTypes.data,
          users: Array.isArray(users) ? users : users.data,
          taxes: Array.isArray(taxes) ? taxes : taxes.data,
          idTypes: Array.isArray(idTypes) ? idTypes : idTypes.data,
          items: (itemsResponseBulk as any).results || (itemsResponseBulk as any).data?.results || [],
          costCenters: Array.isArray(costCenters) ? costCenters : costCenters.data,
          errors: {
            documentTypes: (docTypes as any).error,
            users: (users as any).error,
            taxes: (taxes as any).error,
            idTypes: (idTypes as any).error,
            items: (itemsResponseBulk as any).error,
            costCenters: (costCenters as any).error
          }
        });
    }

    return NextResponse.json(data);
  } catch (e) {
    console.error("Error fetching Siigo metadata:", e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Internal server error",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}
