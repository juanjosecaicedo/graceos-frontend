/**
 * Siigo API Client Service
 * Handles all communication with Siigo API v1
 */

import {
  SiigoAuthRequest,
  SiigoAuthResponse,
  SiigoInvoiceRequest,
  SiigoPurchaseRequest,
  SiigoVoucherRequest,
  SiigoResponse,
  SiigoConfig
} from "../types/siigo.types";
import { configManager } from "@/services/configManager";

const SIIGO_API_BASE_URL = "https://api.siigo.com/v1";
const SIIGO_AUTH_URL = "https://api.siigo.com/auth";

export class SiigoClientService {
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;
  private config: SiigoConfig | null = null;

  /**
   * Initialize the client with configuration from settings
   */
  async initialize(): Promise<void> {
    try {
      const configValue = await configManager.get("finance_siigo_config", 'json');

      if (configValue) {
        this.config = configValue as SiigoConfig;
      } else {
        throw new Error("Siigo configuration not found in settings");
      }
    } catch (error) {
      console.error("Failed to initialize Siigo client:", error);
      throw new Error("Failed to initialize Siigo client. Please configure Siigo settings.");
    }
  }

  /**
   * Get a valid access token, either from cache or by authenticating
   */
  private async getAccessToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    if (!this.config || !this.config.username || !this.config.access_key) {
      await this.initialize();
    }

    if (!this.config || !this.config.username || !this.config.access_key) {
      throw new Error("Siigo credentials are not configured");
    }

    try {
      const authRequest: SiigoAuthRequest = {
        username: this.config.username,
        access_key: this.config.access_key,
      };

      const response = await fetch(SIIGO_AUTH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(authRequest),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.Message || "Authentication failed");
      }

      const authData: SiigoAuthResponse = await response.json();

      this.accessToken = authData.access_token;
      // Set expiry slightly before actual expiry (e.g., 23 hours instead of 24)
      this.tokenExpiry = Date.now() + (authData.expires_in || 86400) * 1000 - (60 * 60 * 1000);

      return this.accessToken;
    } catch (error) {
      console.error("Siigo authentication failed:", error);
      throw new Error("Failed to authenticate with Siigo API");
    }
  }

  /**
   * Make authenticated request to Siigo API
   */
  private async makeRequest<T>(
    endpoint: string,
    method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
    body?: any
  ): Promise<T> {
    const token = await this.getAccessToken();

    const url = `${SIIGO_API_BASE_URL}${endpoint}`;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "Partner-Id": this.config?.partner_id || "AntigravityIntegration",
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

      // Siigo might return no content for some successful requests
      if (response.status === 204) {
        return {} as T;
      }

      const data = await response.json();

      if (!response.ok) {
        const message = data.Errors?.[0]?.Message || data.Message || `Siigo API error: ${response.status}`;
        throw new Error(message);
      }

      return data as T;
    } catch (error) {
      console.error(`Siigo API request failed (${endpoint}):`, error);
      throw error;
    }
  }

  /**
   * Create an invoice (Factura de Venta)
   */
  async createInvoice(request: SiigoInvoiceRequest): Promise<SiigoResponse> {
    try {
      console.log("Creating Siigo invoice:", JSON.stringify(request, null, 2));
      return await this.makeRequest<SiigoResponse>("/invoices", "POST", request);
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
        errors: [{ Code: "error", Message: error instanceof Error ? error.message : "Unknown error" }]
      };
    }
  }

  /**
   * Create a purchase (Factura de Compra / Gasto)
   */
  async createPurchase(request: SiigoPurchaseRequest): Promise<SiigoResponse> {
    try {
      console.log("Creating Siigo purchase:", JSON.stringify(request, null, 2));
      return await this.makeRequest<SiigoResponse>("/purchases", "POST", request);
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
        errors: [{ Code: "error", Message: error instanceof Error ? error.message : "Unknown error" }]
      };
    }
  }

  /**
   * Create a voucher (Recibo de Caja / Ingreso)
   */
  async createVoucher(request: SiigoVoucherRequest): Promise<SiigoResponse> {
    try {
      console.log("Creating Siigo voucher:", JSON.stringify(request, null, 2));
      return await this.makeRequest<SiigoResponse>("/vouchers", "POST", request);
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
        errors: [{ Code: "error", Message: error instanceof Error ? error.message : "Unknown error" }]
      };
    }
  }

  /**
   * Get invoice details
   */
  async getInvoice(id: string): Promise<SiigoResponse> {
    return this.makeRequest<SiigoResponse>(`/invoices/${id}`, "GET");
  }

  /**
   * Check if configured
   */
  async isConfigured(): Promise<boolean> {
    if (!this.config) {
      await this.initialize().catch(() => { });
    }
    return !!(this.config?.username && this.config?.access_key);
  }
}

// Export singleton instance
export const siigoClient = new SiigoClientService();
