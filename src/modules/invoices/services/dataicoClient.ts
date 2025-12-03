/**
 * Dataico API Client Service
 * Handles all communication with Dataico API v2
 */

import {
  DataicoInvoiceRequest,
  DataicoInvoiceResponse,
  DataicoEnvironment
} from "../types/dataico.types";
import { SettingApi } from "@/lib/setting-api";

const DATAICO_API_BASE_URL = "https://api.dataico.com/dataico_api/v2";

export class DataicoClientService {
  private authToken: string | null = null;
  private accountId: string | null = null;
  private userEmail: string | null = null;
  private environment: DataicoEnvironment = "PRUEBAS";

  /**
   * Initialize the client with configuration from settings
   */
  async initialize(): Promise<void> {
    try {
      const config = await SettingApi.getMultiple(["finance_dataico_config"]);

      if (config.success && config.data && config.data.finance_dataico_config) {
        const dataicoConfig = typeof config.data.finance_dataico_config === 'string'
          ? JSON.parse(config.data.finance_dataico_config)
          : config.data.finance_dataico_config;

        this.authToken = dataicoConfig.auth_token;
        this.accountId = dataicoConfig.account_id;
        this.userEmail = dataicoConfig.user_email;
        this.environment = dataicoConfig.environment || "PRUEBAS";
      } else {
        throw new Error("Dataico configuration not found in settings");
      }
    } catch (error) {
      console.error("Failed to initialize Dataico client:", error);
      throw new Error("Failed to initialize Dataico client. Please configure Dataico settings.");
    }
  }

  /**
   * Ensure client is initialized before making requests
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.authToken || !this.accountId) {
      await this.initialize();
    }
  }

  /**
   * Make authenticated request to Dataico API
   */
  private async makeRequest<T>(
    endpoint: string,
    method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
    body?: any
  ): Promise<T> {
    await this.ensureInitialized();

    const url = `${DATAICO_API_BASE_URL}${endpoint}`;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "auth-token": this.authToken!,
    };

    const options: RequestInit = {
      method,
      headers,
    };

    if (body && (method === "POST" || method === "PUT")) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Dataico API error: ${response.status} ${response.statusText}`
        );
      }

      return data as T;
    } catch (error) {
      console.error("Dataico API request failed:", error);
      throw error;
    }
  }

  /**
   * Create an invoice in Dataico
   */
  async createInvoice(request: DataicoInvoiceRequest): Promise<DataicoInvoiceResponse> {
    try {
      // Ensure account ID and environment are set
      if (!request.invoice.dataico_account_id) {
        request.invoice.dataico_account_id = this.accountId!;
      }

      if (!request.invoice.env) {
        request.invoice.env = this.environment;
      }

      // Log request for debugging
      console.log("Creating Dataico invoice:", JSON.stringify(request, null, 2));

      const response = await this.makeRequest<DataicoInvoiceResponse>(
        "/invoices",
        "POST",
        request
      );

      console.log("Dataico invoice created:", response);
      return response;
    } catch (error) {
      console.error("Failed to create Dataico invoice:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred",
        errors: [
          {
            message: error instanceof Error ? error.message : "Unknown error",
          },
        ],
      };
    }
  }

  /**
   * Get invoice details from Dataico
   */
  async getInvoice(invoiceId: string): Promise<DataicoInvoiceResponse> {
    try {
      const response = await this.makeRequest<DataicoInvoiceResponse>(
        `/invoices/${invoiceId}`,
        "GET"
      );

      return response;
    } catch (error) {
      console.error("Failed to get Dataico invoice:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Download invoice PDF from Dataico
   */
  async downloadPDF(invoiceId: string): Promise<Blob | null> {
    try {
      await this.ensureInitialized();

      const url = `${DATAICO_API_BASE_URL}/invoices/${invoiceId}/pdf`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "auth-token": this.authToken!,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download PDF: ${response.status} ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Failed to download Dataico PDF:", error);
      return null;
    }
  }

  /**
   * Cancel an invoice in Dataico
   */
  async cancelInvoice(invoiceId: string, reason?: string): Promise<DataicoInvoiceResponse> {
    try {
      const response = await this.makeRequest<DataicoInvoiceResponse>(
        `/invoices/${invoiceId}/cancel`,
        "POST",
        { reason }
      );

      return response;
    } catch (error) {
      console.error("Failed to cancel Dataico invoice:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Validate invoice data before sending to Dataico
   */
  validateInvoiceRequest(request: DataicoInvoiceRequest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate required fields
    if (!request.invoice) {
      errors.push("Invoice data is required");
      return { valid: false, errors };
    }

    if (!request.invoice.issue_date) {
      errors.push("Issue date is required");
    }

    if (!request.invoice.invoice_type_code) {
      errors.push("Invoice type code is required");
    }

    if (!request.invoice.items || request.invoice.items.length === 0) {
      errors.push("At least one invoice item is required");
    }

    if (!request.invoice.customer) {
      errors.push("Customer information is required");
    } else {
      if (!request.invoice.customer.party_identification) {
        errors.push("Customer identification is required");
      }
      if (!request.invoice.customer.party_identification_type) {
        errors.push("Customer identification type is required");
      }
      if (!request.invoice.customer.email) {
        errors.push("Customer email is required");
      }
    }

    if (!request.invoice.payment_means_type) {
      errors.push("Payment means type is required");
    }

    if (!request.invoice.payment_means) {
      errors.push("Payment means is required");
    }

    // Validate items
    request.invoice.items?.forEach((item, index) => {
      if (!item.description) {
        errors.push(`Item ${index + 1}: Description is required`);
      }
      if (item.quantity === undefined || item.quantity <= 0) {
        errors.push(`Item ${index + 1}: Valid quantity is required`);
      }
      if (item.price === undefined || item.price < 0) {
        errors.push(`Item ${index + 1}: Valid price is required`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get current configuration
   */
  getConfig() {
    return {
      accountId: this.accountId,
      environment: this.environment,
      userEmail: this.userEmail,
      isConfigured: !!(this.authToken && this.accountId),
    };
  }
}

// Export singleton instance
export const dataicoClient = new DataicoClientService();
