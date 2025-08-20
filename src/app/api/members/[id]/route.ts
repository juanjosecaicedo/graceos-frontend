import {NextRequest, NextResponse} from "next/server";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status"
import {MemberService} from "@/services/memberService"
import {updateMemberSchema} from "@/lib/validations"
import {parse} from "date-fns";
import {requireApiAccess} from "@/lib/permissionManager";

/**
 * @swagger
 * /api/members/{id}:
 *   get:
 *     summary: Get a member by ID
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member found
 *       404:
 *         description: Member not found
 *       500:
 *         description: Internal server error
 */
export async function GET(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const member = await MemberService.show(id)

    if (!member || member.length === 0) {
      return NextResponse.json({
        error: "Miembro no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    return NextResponse.json({
      data: member[0]
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error fetching member:', e)
    return NextResponse.json({
      error: "Error al obtener el miembro",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/members/{id}:
 *   put:
 *     summary: Update a member by ID
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Member not found
 *       500:
 *         description: Internal server error
 */
export async function PUT(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    // Check if member exists
    const existingMember = await MemberService.show(id)
    if (!existingMember || existingMember.length === 0) {
      return NextResponse.json({
        error: "Miembro no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    const body = await request.json()

    // Validate the request body
    const partial = updateMemberSchema.partial()
    const validationResult = partial.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({
        error: "Datos de entrada inválidos",
        details: validationResult.error.errors
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    const memberData = validationResult.data

    // Convert date strings to Date objects if they exist
    const processedData: any = {...memberData}
    if (memberData.birthDate) processedData.birthDate = parse(memberData.birthDate, "yyyy-MM-dd", new Date())
    if (memberData.membershipDate) processedData.membershipDate = parse(memberData.membershipDate, "yyyy-MM-dd", new Date())
    if (memberData.baptismDate) processedData.baptismDate = parse(memberData.baptismDate, "yyyy-MM-dd", new Date())
    if (memberData.hireDate) processedData.hireDate = parse(memberData.hireDate, "yyyy-MM-dd", new Date())

    const updatedMember = await MemberService.update(id, processedData, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Miembro actualizado exitosamente",
      data: updatedMember
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error updating member:', e)
    return NextResponse.json({
      error: "Error al actualizar el miembro",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}

/**
 * @swagger
 * /api/members/{id}:
 *   delete:
 *     summary: Delete a member by ID
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member deleted successfully
 *       404:
 *         description: Member not found
 *       500:
 *         description: Internal server error
 */
export async function DELETE(request: NextRequest, {params}: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const id = parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({
        error: "ID inválido"
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      })
    }

    // Check if member exists
    const existingMember = await MemberService.show(id)
    if (!existingMember || existingMember.length === 0) {
      return NextResponse.json({
        error: "Miembro no encontrado"
      }, {
        status: HTTP_STATUS.NOT_FOUND,
        statusText: getStatusMessage(HTTP_STATUS.NOT_FOUND)
      })
    }

    await MemberService.destroy(id, {request, userId: (auth as any).userId})

    return NextResponse.json({
      message: "Miembro eliminado exitosamente"
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    })
  } catch (e) {
    console.error('Error deleting member:', e)
    return NextResponse.json({
      error: "Error al eliminar el miembro",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}
