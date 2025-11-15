
import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {CommercialUserService as userService} from "@/modules/commercial-users/services/commercialUserService";
import {CommercialUsersContactInformationService as contactService} from "@/modules/commercial-users/services/commercialUsersContactInformationService";
import {
  commercialUserCreateSchema,
  commercialUserQuerySchema
} from "@/modules/commercial-users/validations/commercial-users";
import {commercialUsersContactInformation} from "@/drizzle/schema";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;

  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())

    const result = commercialUserQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const {page, perPage, search, sortBy, sortOrder} = result.data;

    const filters: Record<string, any> = {};
    if (search) filters.search = search

    const sort = sortBy && sortOrder ? {field: sortBy, direction: sortOrder} as any : undefined

    const list = await userService.index(page, perPage, filters, sort)

    // Enriquecer con información de contacto
    const enrichedData = await Promise.all(list.data.map(async (u: any) => {
      const ci = await contactService.findBy(commercialUsersContactInformation.commercialUserId, u.id, 1)
      const contact = (ci && (ci as any)[0]) || {}
      return {
        ...u,
        address: contact.address ?? '',
        city: contact.city ?? '',
        state: contact.state ?? '',
        country: contact.country ?? '',
        zipCode: contact.zipCode ?? '',
        phone: contact.phone ?? '',
        phone2: contact.phone2 ?? '',
        email: contact.email ?? '',
      }
    }))

    return NextResponse.json({
      data: enrichedData,
      total: list.total,
      page: list.page,
      perPage: list.perPage,
    }, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = commercialUserCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const step1 = {
      documentType: result.data.documentType,
      document: result.data.document,
      name: result.data.name,
      commercialName: result.data.commercialName || null,
      personType: result.data.personType,
      businessPartnerType: result.data.businessPartnerType,
      sector: result.data.sector,
      ciiu: result.data.ciiu || null,
    } as any

    const created = await userService.store(step1, {request, userId: (auth as any).userId})

    const step2 = {
      commercialUserId: created.id,
      address: result.data.address,
      city: result.data.city,
      state: result.data.state,
      country: result.data.country,
      zipCode: result.data.zipCode || null,
      phone: result.data.phone,
      phone2: result.data.phone2 || null,
      email: result.data.email,
    } as any

    await contactService.store(step2, {request, userId: (auth as any).userId})

    return NextResponse.json({
      data: {
        ...created,
        ...step2,
      }
    }, {
      status: HTTP_STATUS.CREATED
    })
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}