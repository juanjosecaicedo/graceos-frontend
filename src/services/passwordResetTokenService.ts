import { NewPasswordResetToken, passwordResetTokens, users, User } from "@/drizzle/schema";
import { PasswordResetTokenRepository } from "@/repositories/passwordResetTokenRepository";
import { BaseService } from "@/services/baseService";
import { db } from "@/drizzle/db";
import { eq, and, gt } from "drizzle-orm";
import { render } from "@react-email/render";
import ForgotPasswordEmail from "@/emails/forgot-password";
import { createElement } from "react";
import { configManager } from "@/services/configManager";
import * as crypto from "crypto";
import * as bcrypt from "bcrypt";

class PasswordResetTokenServiceClass extends BaseService<typeof PasswordResetTokenRepository, NewPasswordResetToken, any> {
  constructor() {
    super(PasswordResetTokenRepository);
  }

  /**
   * Find user by email
   */
  async findUserByEmail(email: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result.length > 0 ? result[0] : null;
  }

  /**
   * Generate secure random token
   */
  private generateResetToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Request password reset - generates token and sends email
   */
  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    try {
      // Find user by email
      const user = await this.findUserByEmail(email);
      if (!user) {
        // Don't reveal if email exists or not for security
        return {
          success: true,
          message: 'Si el correo existe en nuestro sistema, recibirás un enlace de restablecimiento.'
        };
      }

      // Clean up any existing tokens for this user
      await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));

      // Generate new token
      const token = this.generateResetToken();

      // Create reset token record
      await this.store({
        userId: user.id,
        token: token
      });

      // Send email
      await this.sendResetEmail(user, token);

      return {
        success: true,
        message: 'Si el correo existe en nuestro sistema, recibirás un enlace de restablecimiento.'
      };
    } catch (error) {
      console.error('Error in requestPasswordReset:', error);
      return {
        success: false,
        message: 'Error al procesar la solicitud. Por favor, intenta nuevamente.'
      };
    }
  }

  /**
   * Send password reset email
   */
  private async sendResetEmail(user: User, token: string) {
    try {
      const logo = await configManager.getString('app_logo');
      
      // Create email element
      const emailElement = createElement(ForgotPasswordEmail, {
        logo: logo,
        userName: user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email,
        resetToken: token,
        resetUrl: `${process.env.FRONTEND_URL || 'https://iglesia.com'}/reset-password?token=${token}`,
        churchName: "Iglesia Cristiana Central", // You might want to get this from config
        contactEmail: "info@iglesia.com", // You might want to get this from config
        contactPhone: "+57 300 123 4567", // You might want to get this from config
        expirationTime: "1 hora"
      });

      const emailHtml = await render(emailElement);
      const { emailQueue } = await import("@/services/email/emailQueue");

      await emailQueue.addToQueue('raw', {
        options: {
          to: user.email,
          subject: 'Restablecimiento de Contraseña - Iglesia',
          html: emailHtml,
        }
      });
    } catch (error) {
      console.error('Error sending reset email:', error);
      throw error;
    }
  }

  /**
   * Validate reset token and check expiration
   */
  async validateResetToken(token: string): Promise<{ valid: boolean; userId?: number; message: string }> {
    try {
      // Find token record
      const tokenRecord = await db
        .select()
        .from(passwordResetTokens)
        .where(eq(passwordResetTokens.token, token))
        .limit(1);

      if (tokenRecord.length === 0) {
        return {
          valid: false,
          message: 'Token de restablecimiento inválido o expirado.'
        };
      }

      const record = tokenRecord[0];
      
      // Check if token is expired (1 hour expiration)
      const tokenAge = Date.now() - new Date(record.createdAt).getTime();
      const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
      
      if (tokenAge > oneHour) {
        // Clean up expired token
        await db.delete(passwordResetTokens).where(eq(passwordResetTokens.id, record.id));
        return {
          valid: false,
          message: 'El token de restablecimiento ha expirado. Por favor, solicita uno nuevo.'
        };
      }

      return {
        valid: true,
        userId: record.userId,
        message: 'Token válido.'
      };
    } catch (error) {
      console.error('Error validating reset token:', error);
      return {
        valid: false,
        message: 'Error al validar el token.'
      };
    }
  }

  /**
   * Reset user password using valid token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      // Validate token first
      const tokenValidation = await this.validateResetToken(token);
      if (!tokenValidation.valid || !tokenValidation.userId) {
        return {
          success: false,
          message: tokenValidation.message
        };
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // Update user password
      await db
        .update(users)
        .set({ 
          password: hashedPassword,
          updatedAt: new Date()
        })
        .where(eq(users.id, tokenValidation.userId));

      // Clean up used token
      await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));

      return {
        success: true,
        message: 'Contraseña actualizada exitosamente. Puedes iniciar sesión con tu nueva contraseña.'
      };
    } catch (error) {
      console.error('Error resetting password:', error);
      return {
        success: false,
        message: 'Error al actualizar la contraseña. Por favor, intenta nuevamente.'
      };
    }
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {

    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: passwordResetTokens.createdAt,
      updatedAt: passwordResetTokens.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: passwordResetTokens.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewPasswordResetToken): Promise<NewPasswordResetToken> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewPasswordResetToken>): Promise<Partial<NewPasswordResetToken>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const PasswordResetTokenService = new PasswordResetTokenServiceClass();
