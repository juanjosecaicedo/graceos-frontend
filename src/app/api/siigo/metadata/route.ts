import { type NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/lib/api-error-handler"
import { HTTP_STATUS } from "@/lib/http-status"

/**
 * GET /api/siigo/metadata
 * Fetch metadata from Siigo API (document types, users, taxes, payment types)
 */
export async function GET(request: NextRequest) {

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "document-types" | "users" | "taxes" | "payment-types" | "id-types" | "items" | "cost-centers";
    const docType = searchParams.get("docType") as "FV" | "FC" | "RC" | undefined;
    const documentId = searchParams.get("documentId");
    let isConfigured = true;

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

        break;
      case "users":

        break;
      case "taxes":

        break;
      case "payment-types":
        if (!documentId) {
          return NextResponse.json({ error: "documentId is required for payment-types" }, { status: HTTP_STATUS.BAD_REQUEST });
        }
        console.log("documentId", documentId);

        break;
      case "id-types":

        break;
      case "items":

        break;
      case "cost-centers":

        break;
      default:
      // Returns all essential metadata if no type specified
      // We use catch for each request to make it resilient (e.g. if products module is not available

    }

    return NextResponse.json(data);
  } catch (e) {
    return handleApiError(e, "siigo/metadata")
  }
}
