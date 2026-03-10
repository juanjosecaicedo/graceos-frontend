import { NewInvoice, invoices, Invoices } from "@/modules/invoices/db-schema/invoices";
import { InvoiceRepository } from "@/modules/invoices/repositories/invoiceRepository";
import { InvoiceItemsRepository } from "@/modules/invoices/repositories/invoiceItemsRepository";
import { InvoiceRulesRepository } from "@/modules/invoices/repositories/invoiceRulesRepository";
import { BaseService } from "@/services/baseService";
import { dataicoClient } from "./dataicoClient";
import { rulesEngine } from "./rulesEngine";
import {
  expenseToInvoice,
  invoiceToDataico,
  dataicoToInvoice,
  invoiceToSiigo,
  invoiceToSiigoPurchase,
  siigoToInvoice,
  calculateInvoiceTotals,
  generateInvoiceNumber
} from "../utils/invoiceMapper";
import { siigoClient } from "./siigoClient";
import {
  InvoiceGenerationRequest,
  InvoiceData,
  InvoiceItemData,
  BillingProvider,
  InvoiceStatus,
  SiigoResponse
} from "../types";
import { RuleContext } from "../types/rules.types";
import { Expenses, expenses } from "@/modules/expenses/db-schema/expenses";
import { db } from "@/drizzle/db";
import { eq, and } from "drizzle-orm";
import { churchMeta } from "@/drizzle/schema";

class InvoiceServiceClass extends BaseService<typeof InvoiceRepository, NewInvoice, any> {
  constructor() {
    super(InvoiceRepository);
  }

  /**
   * Generate invoice from expense
   */
  async generateFromExpense(
    expenseId: number,
    options: {
      applyRules?: boolean;
      sendImmediately?: boolean;
      churchId?: number;
    } = {}
  ): Promise<{ success: boolean; invoice?: any; message?: string; errors?: string[] }> {
    try {
      // Get expense
      const [expense] = await db.select().from(expenses).where(eq(expenses.id, expenseId));

      if (!expense) {
        return { success: false, message: "Expense not found" };
      }

      // Convert expense to invoice
      const { invoice: invoiceData, items: itemsData } = expenseToInvoice(expense as Expenses & { category?: { name: string } }, options.churchId);

      // Apply rules if requested
      let finalInvoice = invoiceData;
      let finalItems = itemsData;

      if (options.applyRules && options.churchId) {
        const rules = await InvoiceRulesRepository.findActiveRules(options.churchId);

        const context: RuleContext = {
          sourceType: "expense",
          sourceId: expenseId,
          sourceData: expense,
          invoice: invoiceData,
          items: itemsData,
          churchId: options.churchId,
        };

        const result = await rulesEngine.evaluateRules(rules, context);

        if (result.success) {
          finalInvoice = result.modifiedInvoice;
          finalItems = result.modifiedItems;
        } else {
          return { success: false, message: "Error applying rules", errors: result.errors };
        }
      }

      // Calculate totals
      const totals = calculateInvoiceTotals(finalItems);
      finalInvoice.subtotalAmount = totals.subtotal;
      finalInvoice.taxAmount = totals.taxAmount;
      finalInvoice.totalAmount = totals.total;

      // Create invoice
      const createdInvoice = await this.createWithItems(finalInvoice as any, finalItems as any);

      // Send immediately if requested
      if (options.sendImmediately) {
        await this.sendToProvider(createdInvoice.id, BillingProvider.DATAICO);
      }

      return { success: true, invoice: createdInvoice };
    } catch (error) {
      console.error("Error generating invoice from expense:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Generate invoice from custom data
   */
  async generateFromCustomData(
    request: InvoiceGenerationRequest
  ): Promise<{ success: boolean; invoice?: any; message?: string; errors?: string[] }> {
    try {
      let invoiceData: Partial<InvoiceData> = {
        churchId: request.churchId,
        commercialUserId: request.commercialUserId,
        issueDate: request.issueDate,
        dueDate: request.dueDate,
        status: InvoiceStatus.DRAFT,
        notes: request.notes,
        internalNotes: request.internalNotes,
        customerName: request.customer?.name,
        customerIdentification: request.customer?.identification,
        customerEmail: request.customer?.email,
      };

      let itemsData: Partial<InvoiceItemData>[] = request.items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        sku: item.sku,
        taxRate: item.taxRate,
        discountRate: item.discountRate,
        subtotal: item.quantity * item.unitPrice,
        total: item.quantity * item.unitPrice,
      }));

      // Apply rules if requested
      if (request.applyRules && request.churchId) {
        const rules = await InvoiceRulesRepository.findActiveRules(request.churchId);

        const context: RuleContext = {
          sourceType: request.sourceType,
          sourceId: request.sourceId,
          invoice: invoiceData,
          items: itemsData,
          churchId: request.churchId,
        };

        const result = await rulesEngine.evaluateRules(rules, context);

        if (result.success) {
          invoiceData = result.modifiedInvoice;
          itemsData = result.modifiedItems;
        } else {
          return { success: false, message: "Error applying rules", errors: result.errors };
        }
      }

      // Calculate totals
      const totals = calculateInvoiceTotals(itemsData);
      invoiceData.subtotalAmount = totals.subtotal;
      invoiceData.taxAmount = totals.taxAmount;
      invoiceData.totalAmount = totals.total;

      // Create invoice
      const createdInvoice = await this.createWithItems(invoiceData as any, itemsData as any);

      // Send immediately if requested
      if (request.sendImmediately) {
        await this.sendToProvider(createdInvoice.id, BillingProvider.DATAICO);
      }

      return { success: true, invoice: createdInvoice };
    } catch (error) {
      console.error("Error generating invoice:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Create invoice with items
   */
  async createWithItems(
    invoiceData: Partial<NewInvoice>,
    items: Partial<InvoiceItemData>[]
  ): Promise<any> {
    // Create invoice
    const invoice = await this.store(invoiceData as NewInvoice);

    // Create items
    const itemsToCreate = items.map(item => ({
      ...item,
      invoiceId: invoice.id,
    }));

    const createdItems = await InvoiceItemsRepository.createMany(itemsToCreate as any);

    return {
      ...invoice,
      items: createdItems,
    };
  }

  /**
   * Send invoice to billing provider
   */
  async sendToProvider(
    invoiceId: number,
    provider: BillingProvider = BillingProvider.DATAICO,
    options: {
      sendEmail?: boolean;
      emailAddresses?: string[];
    } = {}
  ): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      // Get invoice with items
      const results = await this.findBy(invoices.id, invoiceId);
      if (!results || results.length === 0) {
        return { success: false, message: "Invoice not found" };
      }
      const invoice = results[0];

      const items = await InvoiceItemsRepository.findByInvoiceId(invoiceId);
      if (provider === BillingProvider.DATAICO) {
        return await this.sendToDataico(invoice, items, options);
      } else if (provider === BillingProvider.SIIGO) {
        return await this.sendToSiigo(invoice, items, options);
      }

      return { success: false, message: "Unknown provider" };
    } catch (error) {
      console.error("Error sending invoice to provider:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send invoice to Dataico
   */
  private async sendToDataico(
    invoice: any,
    items: any[],
    options: { sendEmail?: boolean; emailAddresses?: string[] }
  ): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      // Get Dataico config
      dataicoClient.initialize()
      const config = dataicoClient.getConfig();

      if (!config.isConfigured) {
        return { success: false, message: "Dataico not configured" };
      }

      // If no items exist, create a default item from the total amount
      let invoiceItems = items;
      if (!items || items.length === 0) {
        console.log("No items found, creating default item from total amount");
        const totalAmount = Number(invoice.totalAmount) || 0;
        invoiceItems = [{
          description: invoice.notes || "Servicio",
          quantity: "1",
          unitPrice: invoice.totalAmount,
          subtotal: invoice.totalAmount,
          total: invoice.totalAmount,
          taxAmount: "0",
          taxRate: "0",
          measuringUnit: "UND",
        }];
      }

      // Map to Dataico format
      const dataicoRequest = invoiceToDataico(invoice, invoiceItems, {
        accountId: config.accountId!,
        environment: config.environment,
        sendEmail: options.sendEmail,
        emailAddresses: options.emailAddresses,
      });

      // Validate request
      const validation = dataicoClient.validateInvoiceRequest(dataicoRequest);
      if (!validation.valid) {
        return {
          success: false,
          message: "Invalid invoice data",
          data: { errors: validation.errors }
        };
      }

      // Send to Dataico
      const response = await dataicoClient.createInvoice(dataicoRequest);

      if (response.success) {
        // Update invoice with response
        const updatedInvoice = dataicoToInvoice(response, invoice);
        await this.update(invoice.id, updatedInvoice as any);

        return {
          success: true,
          message: "Invoice sent successfully",
          data: response.data
        };
      } else {
        // Update invoice with error
        await this.update(invoice.id, {
          status: InvoiceStatus.ERROR,
          errorMessage: response.message || "Unknown error from Dataico",
        } as any);

        return {
          success: false,
          message: response.message || "Error sending to Dataico",
          data: response.errors
        };
      }
    } catch (error) {
      console.error("Error sending to Dataico:", error);

      // Update invoice with error
      await this.update(invoice.id, {
        status: InvoiceStatus.ERROR,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
      } as any);

      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send invoice to Siigo
   */
  private async sendToSiigo(
    invoice: any,
    items: any[],
    options: { sendEmail?: boolean; emailAddresses?: string[] }
  ): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      // Initialize Siigo client
      await siigoClient.initialize();
      const isConfigured = await siigoClient.isConfigured();

      if (!isConfigured) {
        return { success: false, message: "Siigo no está configurado." };
      }

      // Get Siigo configuration
      const siigoConfig = siigoClient.getConfig();
      const isPurchase = invoice.invoiceType === 'purchase';

      // Validate config based on invoice type
      if (isPurchase) {
        if (!siigoConfig?.purchase_document_id || !siigoConfig?.purchase_payment_id) {
          return {
            success: false,
            message: "Configuración de Siigo incompleta para Compras. Por favor configure el Tipo de Comprobante y Método de Pago en Ajustes > Finanzas."
          };
        }
      } else {
        if (!siigoConfig?.invoice_document_id || !siigoConfig?.seller_id || !siigoConfig?.payment_id) {
          return {
            success: false,
            message: "Configuración de Siigo incompleta para Ventas. Por favor configure el Tipo de Comprobante, Vendedor y Método de Pago en Ajustes > Finanzas."
          };
        }
      }

      // Validate identification
      const identification = (invoice as any).customer?.documentNumber || (invoice as any).customer?.document || invoice.customerIdentification;
      if (!identification) {
        return {
          success: false,
          message: `La factura no tiene identificación del ${isPurchase ? 'proveedor' : 'cliente'}. Por favor edite la factura.`
        };
      }

      // If no items exist, create a default item from the total amount
      let invoiceItems = items;
      if (!items || items.length === 0) {
        const totalAmount = Number(invoice.totalAmount) || 0;
        invoiceItems = [{
          description: invoice.notes || (isPurchase ? "Gasto" : "Servicio"),
          quantity: 1,
          unitPrice: totalAmount,
          total: totalAmount,
        }];
      }

      // Fetch church meta for cost_center_id
      const metaDoc = await db.select()
        .from(churchMeta)
        .where(and(
          eq(churchMeta.churchId, invoice.churchId),
          eq(churchMeta.name, 'siigo_cost_center_id')
        ))
        .limit(1);

      const costCenterId = metaDoc.length > 0 && metaDoc[0].value ? parseInt(metaDoc[0].value) : undefined;

      let response: SiigoResponse;

      if (isPurchase) {
        // Map to Siigo Purchase format
        const siigoRequest = await invoiceToSiigoPurchase(invoice, invoiceItems, {
          documentId: siigoConfig.purchase_document_id,
          costCenterId: costCenterId,
          paymentId: siigoConfig.purchase_payment_id,
          taxId: siigoConfig.purchase_tax_id,
        });
        response = await siigoClient.createPurchase(siigoRequest);
      } else {
        // Map to Siigo Invoice format
        const siigoRequest = invoiceToSiigo(invoice, invoiceItems, {
          documentId: siigoConfig.invoice_document_id,
          sellerId: siigoConfig.seller_id,
          costCenterId: costCenterId,
          paymentId: siigoConfig.payment_id,
          taxId: siigoConfig.tax_id,
          productCode: siigoConfig.product_code,
        });
        response = await siigoClient.createInvoice(siigoRequest);
      }

      if (response.id || (response as any).metadata?.id) {
        // Update invoice with response
        const updatedInvoice = siigoToInvoice(response, invoice);
        await this.update(invoice.id, updatedInvoice as any);

        return {
          success: true,
          message: `Factura enviada a Siigo (${isPurchase ? 'Compra' : 'Venta'}) correctamente`,
          data: response
        };
      } else {
        const errorMessage = response.errors?.[0]?.Message || response.message || "Error desconocido de Siigo";

        // Update invoice with error
        await this.update(invoice.id, {
          status: InvoiceStatus.ERROR,
          errorMessage: errorMessage,
        } as any);

        return {
          success: false,
          message: errorMessage,
          data: response.errors
        };
      }
    } catch (error) {
      console.error("Error sending to Siigo:", error);

      // Update invoice with error
      await this.update(invoice.id, {
        status: InvoiceStatus.ERROR,
        errorMessage: error instanceof Error ? error.message : "Error desconocido",
      } as any);

      return {
        success: false,
        message: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  /**
   * Update invoice status
   */
  async updateStatus(
    invoiceId: number,
    status: InvoiceStatus
  ): Promise<{ success: boolean; message?: string }> {
    try {
      await this.update(invoiceId, { status } as any);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: invoices.customerName, type: 'search' as const },
      status: { field: invoices.status, type: 'exact' as const },
      provider: { field: invoices.provider, type: 'exact' as const },
      invoiceType: { field: invoices.invoiceType, type: 'exact' as const },
      churchId: { field: invoices.churchId, type: 'exact' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      issueDate: invoices.issueDate,
      totalAmount: invoices.totalAmount,
      customerName: invoices.customerName,
      status: invoices.status,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: invoices.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewInvoice): Promise<NewInvoice> {
    // Generate invoice number if not provided
    if (!data.invoiceNumber) {
      // Get last invoice number for this church/prefix
      // This is a simplified version - you might want to implement proper numbering
      data.invoiceNumber = generateInvoiceNumber(data.prefix || undefined);
    }

    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewInvoice>): Promise<Partial<NewInvoice>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const InvoiceService = new InvoiceServiceClass();
