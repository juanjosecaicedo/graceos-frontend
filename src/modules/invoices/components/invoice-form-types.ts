import { InvoiceAttributes } from "../types/invoices";

export interface InvoiceItemFormItem {
  description: string;
  quantity: number;
  unit_price: number;
  sku?: string;
  tax_rate?: number;
  discount_rate?: number;
  measuring_unit?: string;
  source_type?: string;
  source_id?: number;
}

export interface InvoiceFormValues {
  type: "sale" | "purchase";
  church_id?: number;
  issue_date: Date;
  due_date?: Date;
  total_amount: number;
  customer_name?: string;
  customer_identification?: string;
  customer_email?: string;
  notes?: string;
  prefix?: string;
  commercial_user_id?: string;
  send_immediately?: boolean;
  items?: InvoiceItemFormItem[];
}

export interface InvoiceFormProps {
  mode: "create" | "edit";
  id?: string;
  initial_data?: InvoiceAttributes;
}

