import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PasswordResetTokenService } from "@/services/passwordResetTokenService";

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token es requerido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  passwordConfirm: z.string().min(6, "La confirmación de contraseña es requerida")
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Las contraseñas no coinciden",
  path: ["passwordConfirm"]
});

const validateTokenSchema = z.object({
  token: z.string().min(1, "Token es requerido")
});

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Reset password with token
 *     description: Reset user password using a valid reset token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - password
 *               - passwordConfirm
 *             properties:
 *               token:
 *                 type: string
 *                 description: Password reset token
 *                 example: "abc123def456..."
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: New password
 *                 example: "newPassword123"
 *               passwordConfirm:
 *                 type: string
 *                 minLength: 6
 *                 description: Password confirmation
 *                 example: "newPassword123"
 *     responses:
 *       200:
 *         description: Password reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Contraseña actualizada exitosamente. Puedes iniciar sesión con tu nueva contraseña."
 *       400:
 *         description: Invalid data or token expired
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Token de restablecimiento inválido o expirado."
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Error interno del servidor"
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Validate reset token
 *     description: Check if a reset token is valid and not expired
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Password reset token to validate
 *     responses:
 *       200:
 *         description: Token validation result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 valid:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Token válido."
 *       400:
 *         description: Invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 valid:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Token de restablecimiento inválido o expirado."
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = resetPasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.errors[0]?.message || "Datos inválidos"
        },
        { status: 400 }
      );
    }

    const { token, password } = validation.data;

    // Reset password
    const result = await PasswordResetTokenService.resetPassword(token, password);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.message
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: result.success,
      message: result.message
    });

  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    // Validate query parameter
    const validation = validateTokenSchema.safeParse({ token });
    if (!validation.success) {
      return NextResponse.json(
        {
          valid: false,
          message: "Token es requerido"
        },
        { status: 400 }
      );
    }

    // Validate token
    const result = await PasswordResetTokenService.validateResetToken(token!);

    return NextResponse.json({
      valid: result.valid,
      message: result.message
    });

  } catch (error) {
    console.error("Validate token error:", error);
    return NextResponse.json(
      {
        valid: false,
        message: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}