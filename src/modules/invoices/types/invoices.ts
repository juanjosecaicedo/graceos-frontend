/**
 * Invoice Types
 * Type definitions for invoices module
 */

import { BaseFilters } from "@/types/Api";

export interface Invoice {
  id: number;
  churchId?: number;
  commercialUserId?: number;
  invoiceNumber?: string;
  prefix?: string;
  status: string;
  provider?: string;
  subtotalAmount?: string;
  taxAmount?: string;
  totalAmount: string;
  issueDate: Date;
  dueDate?: Date;
  sentAt?: Date;
  paidAt?: Date;
  providerInvoiceId?: string;
  providerResponse?: any;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  invoiceType?: string;
  notes?: string;
  internalNotes?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  church?: {
    id: number;
    name: string;
  };
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: number;
  invoiceId: number;
  sourceType?: string;
  sourceId?: number;
  sku?: string;
  description: string;
  quantity: string;
  unitPrice: string;
  originalPrice?: string;
  discountRate?: string;
  discountAmount?: string;
  subtotal: string;
  taxAmount?: string;
  total: string;
  taxCategory?: string;
  taxRate?: string;
  measuringUnit?: string;
  taxes?: any;
  retentions?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoicesRoot {
  data: Invoice[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface Filters extends BaseFilters {
  search?: string;
  status?: string;
  provider?: string;
  invoiceType?: string;
  churchId?: number;
}

export interface CreateData {
  invoiceType?: string;
  churchId?: number;
  commercialUserId?: number;
  issueDate: string | Date;
  dueDate?: string | Date;
  totalAmount: number;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  items?: {
    sku?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate?: number;
    discountRate?: number;
    measuringUnit?: string;
    sourceType?: string;
    sourceId?: number;
  }[];
  notes?: string;
  internalNotes?: string;
  prefix?: string;
  applyRules?: boolean;
  sendImmediately?: boolean;
  expenseId?: number;
}

export interface UpdateData {
  status?: string;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  commercialUserId?: number;
  notes?: string;
  internalNotes?: string;
  dueDate?: string | Date;
}
