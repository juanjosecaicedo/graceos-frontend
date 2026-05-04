import { CrudApi } from "@/lib/api/CrudApi";
import { 
  EventCollection, 
  RootEventCollections, 
  EventCollectionFilters, 
  CreateEventCollectionData, 
  UpdateEventCollectionData,
  EventCollectionFinancials,
  PaymentData,
  ItemData,
  SaleData
} from "@/modules/event-collections/types";

class EventCollections extends CrudApi<
  { data: EventCollection }, 
  RootEventCollections, 
  EventCollectionFilters, 
  CreateEventCollectionData, 
  UpdateEventCollectionData
> {
  constructor() {
    super('/api/', 'event-collections');
  }

  async getFinancials(id: number): Promise<EventCollectionFinancials> {
    return await this.request<EventCollectionFinancials>(`${this.resourcePath}/${id}/financials`, {
      method: 'GET'
    });
  }

  async recordPayment(data: PaymentData): Promise<any> {
    return await this.request<any>(`${this.resourcePath}/${data.eventCollectionId}/payments`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async addItem(data: ItemData): Promise<any> {
    return await this.request<any>(`${this.resourcePath}/${data.eventCollectionId}/items`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async recordSale(data: SaleData): Promise<any> {
    return await this.request<any>(`${this.resourcePath}/${data.eventCollectionId}/sales`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
}

export const eventCollectionsApi = new EventCollections();
