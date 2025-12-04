/**
 * Invoice Data Mappers
 * Transform data between different formats
 */

import { Expenses } from "@/modules/expenses/db-schema/expenses";
import {
  DataicoInvoiceRequest,
  DataicoCustomer,
  DataicoInvoiceItem,
  DataicoInvoice
} from "../types/dataico.types";
import { InvoiceData, InvoiceItemData } from "../types/rules.types";
import { format } from "date-fns";

/**
 * Convert expense to invoice structure
 */
export function expenseToInvoice(
  expense: Expenses & { category?: { name: string } },
  churchId?: number
): { invoice: Partial<InvoiceData>; items: Partial<InvoiceItemData>[] } {
  const invoice: Partial<InvoiceData> = {
    churchId,
    totalAmount: Number(expense.amount),
    subtotalAmount: Number(expense.amount),
    issueDate: expense.date.toISOString(),
    status: "draft",
    notes: `Generada desde gasto: ${expense.name}`,
  };

  const items: Partial<InvoiceItemData>[] = [
    {
      description: expense.name,
      quantity: 1,
      unitPrice: Number(expense.amount),
      subtotal: Number(expense.amount),
      total: Number(expense.amount),
    },
  ];

  return { invoice, items };
}

/**
 * Convert internal invoice to Dataico format
 */
export function invoiceToDataico(
  invoice: Partial<InvoiceData>,
  items: Partial<InvoiceItemData>[],
  config: {
    accountId: string;
    environment: "PRUEBAS" | "PRODUCCION";
    sendEmail?: boolean;
    emailAddresses?: string[];
  }
): DataicoInvoiceRequest {
  // Map customer information with defaults if missing
  const customer: DataicoCustomer = {
    party_identification: invoice.customerIdentification || "222222222", // Default NIT for generic customer
    party_identification_type: "NIT", // Default, should be configurable
    party_type: "PERSONA_JURIDICA", // Default, should be configurable
    email: invoice.customerEmail || "facturacion@example.com", // Default email
    company_name: invoice.customerName || "Cliente General",
  };

  // Map invoice items
  const dataicoItems: DataicoInvoiceItem[] = items.map(item => ({
    description: item.description || "",
    quantity: Number(item.quantity) || 1,
    price: Number(item.unitPrice) || 0,
    "measuring-unit": item.measuringUnit || "UND",
    sku: item.sku,
    "original-price": item.originalPrice ? Number(item.originalPrice) : undefined,
    "discount-rate": item.discountRate ? Number(item.discountRate) : undefined,
    taxes: item.taxRate ? [{
      "tax-category": item.taxCategory || "IVA",
      "tax-rate": Number(item.taxRate),
      "tax-amount": item.taxAmount ? Number(item.taxAmount) : undefined,
    }] : undefined,
  }));

  // Build Dataico invoice
  const dataicoInvoice: DataicoInvoice = {
    dataico_account_id: config.accountId,
    env: config.environment,
    issue_date: formatDateForDataico(invoice.issueDate || new Date().toISOString()),
    invoice_type_code: "FACTURA_VENTA",
    payment_means_type: "CONTADO",
    payment_means: "CASH",
    customer,
    items: dataicoItems,
    currency: "COP", // Should be configurable
    notes: invoice.notes ? [invoice.notes] : undefined,
    number: invoice.invoiceNumber,
    numbering: invoice.prefix ? {
      prefix: invoice.prefix,
      flexible: true,
    } : undefined,
  };

  // Build request
  const request: DataicoInvoiceRequest = {
    actions: {
      send_dian: true,
      send_email: config.sendEmail || false,
      email: config.emailAddresses?.join(";"),
    },
    invoice: dataicoInvoice,
  };

  return request;
}

/**
 * Parse Dataico response to internal invoice format
 */
export function dataicoToInvoice(
  response: any,
  originalInvoice: Partial<InvoiceData>
): Partial<InvoiceData> {
  if (!response.success || !response.data) {
    return {
      ...originalInvoice,
      status: "error",
      errorMessage: response.message || "Error desconocido de Dataico",
    };
  }

  const data = response.data;

  return {
    ...originalInvoice,
    status: "sent",
    providerInvoiceId: data.id,
    invoiceNumber: data.invoice_number,
    prefix: data.prefix,
    sentAt: new Date(),
    providerResponse: response,
    errorMessage: undefined,
  };
}

/**
 * Format date for Dataico API (DD/MM/YYYY)
 */
export function formatDateForDataico(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "dd/MM/yyyy");
}

/**
 * Format datetime for Dataico API (DD/MM/YYYY HH:mm:ss)
 */
export function formatDateTimeForDataico(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "dd/MM/yyyy HH:mm:ss");
}

/**
 * Calculate invoice totals from items
 */
export function calculateInvoiceTotals(items: Partial<InvoiceItemData>[]): {
  subtotal: number;
  taxAmount: number;
  total: number;
} {
  let subtotal = 0;
  let taxAmount = 0;
  let total = 0;

  for (const item of items) {
    subtotal += Number(item.subtotal) || 0;
    taxAmount += Number(item.taxAmount) || 0;
    total += Number(item.total) || 0;
  }

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

/**
 * Generate invoice number
 */
export function generateInvoiceNumber(
  prefix?: string,
  lastNumber?: number
): string {
  const number = (lastNumber || 0) + 1;
  const paddedNumber = String(number).padStart(6, "0");
  return prefix ? `${prefix}${paddedNumber}` : paddedNumber;
}
