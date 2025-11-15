import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {CommercialUserService as userService} from "@/modules/commercial-users/services/commercialUserService";
import {CommercialUsersContactInformationService as contactService} from "@/modules/commercial-users/services/commercialUsersContactInformationService";
import {
  commercialUserUpdateSchema
} from "@/modules/commercial-users/validations/commercial-users";
import {commercialUsersContactInformation} from "@/drizzle/schema";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const data = await userService.show(Number(ID))
    if (!data[0]) return NextResponse.json({error: "No se encontró el registro"}, {status: HTTP_STATUS.NOT_FOUND})

    const ci = await contactService.findBy(commercialUsersContactInformation.commercialUserId, Number(ID), 1)
    const contact = (ci && (ci as any)[0]) || {}
    return NextResponse.json({
      data: {
        ...data[0],
        address: contact.address ?? '',
        city: contact.city ?? '',
        state: contact.state ?? '',
        country: contact.country ?? '',
        zipCode: contact.zipCode ?? '',
        phone: contact.phone ?? '',
        phone2: contact.phone2 ?? '',
        email: contact.email ?? '',
      }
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

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const body = await request.json();
    const result = commercialUserUpdateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    // Separar campos para la tabla principal y contacto
    const step1: any = {}
    const step2: any = {}
    const fieldsStep1 = [
      'documentType','document','name','commercialName','personType','businessPartnerType','sector','ciiu'
    ] as const
    const fieldsStep2 = [
      'address','city','state','country','zipCode','phone','phone2','email'
    ] as const

    fieldsStep1.forEach((k) => {
      if (k in result.data) (step1 as any)[k] = (result.data as any)[k]
    })
    fieldsStep2.forEach((k) => {
      if (k in result.data) (step2 as any)[k] = (result.data as any)[k]
    })

    let updated: any = {}
    if (Object.keys(step1).length > 0) {
      updated = await userService.update(Number(ID), step1, {request, userId: (auth as any).userId})
    } else {
      const data = await userService.show(Number(ID))
      updated = data[0]
    }

    if (Object.keys(step2).length > 0) {
      const ci = await contactService.findBy(commercialUsersContactInformation.commercialUserId, Number(ID), 1)
      const contact = (ci && (ci as any)[0])
      if (contact) {
        await contactService.update(contact.id, step2, {request, userId: (auth as any).userId})
      } else {
        await contactService.store({
          commercialUserId: Number(ID),
          ...step2
        } as any, {request, userId: (auth as any).userId})
      }
    }

    // Responder registro actualizado con contacto
    const ci2 = await contactService.findBy(commercialUsersContactInformation.commercialUserId, Number(ID), 1)
    const contact2 = (ci2 && (ci2 as any)[0]) || {}
    return NextResponse.json({
      data: {
        ...updated,
        address: contact2.address ?? '',
        city: contact2.city ?? '',
        state: contact2.state ?? '',
        country: contact2.country ?? '',
        zipCode: contact2.zipCode ?? '',
        phone: contact2.phone ?? '',
        phone2: contact2.phone2 ?? '',
        email: contact2.email ?? '',
      }
    }, {status: HTTP_STATUS.OK})
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "COMMERCIAL_USERS");
  if (!auth.ok) return auth.response;
  const {id: ID} = await params;
  if (isNaN(Number(ID))) return NextResponse.json(
    {error: "Invalid id"},
    {status: HTTP_STATUS.BAD_REQUEST}
  )

  try {
    const exists = await userService.show(Number(ID))
    if (!exists[0]) return NextResponse.json({error: "No se encontró el registro"}, {status: HTTP_STATUS.NOT_FOUND})
    const data = await userService.destroy(Number(ID), {request, userId: (auth as any).userId})
    return NextResponse.json({data}, {status: HTTP_STATUS.OK})
  } catch (e) {
    return NextResponse.json({
      error: 'Internal server error',
      details: e instanceof Error ? e.message : 'Unknown error',
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}