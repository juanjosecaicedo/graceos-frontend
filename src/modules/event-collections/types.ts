import { BaseFilters, BaseRootResponse } from "@/types/Api";

export interface EventCollection {
  id: number;
  eventId: number;
  title: string;
  description?: string;
  totalAmount: number;
  collectedAmount: number;
  allowInstallments: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  event?: {
    id: number;
    title: string;
  };
}

export interface RootEventCollections extends BaseRootResponse {
  data: EventCollection[];
}

export interface EventCollectionFilters extends BaseFilters {
  search?: string;
  eventId?: number;
}

export type CreateEventCollectionData = {
  eventId: number;
  title: string;
  description?: string;
  totalAmount: number;
  allowInstallments?: boolean;
  isActive?: boolean;
};

export interface UpdateEventCollectionData extends Partial<CreateEventCollectionData> {
  id: number;
}

export interface EventCollectionFinancials {
  payments: any[];
  items: any[];
  sales: any[];
  summary: {
    totalPayments: number;
    totalSales: number;
  };
}

export interface PaymentData {
  eventCollectionId: number;
  memberId?: number;
  personName?: string;
  amount: number;
  paymentDate?: string | Date;
  paymentMethod?: string;
  status?: string;
  notes?: string;
}

export interface ItemData {
  eventCollectionId: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
}

export interface SaleData {
  eventCollectionId: number;
  itemId: number;
  memberId?: number;
  personName?: string;
  quantity: number;
  totalPrice: number;
  saleDate?: string | Date;
}
