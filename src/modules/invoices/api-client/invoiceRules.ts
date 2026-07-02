/**
 * Invoice Rules API Client
 */

export interface RuleConditionData {
  field: string;
  operator: string;
  value?: unknown;
}

export interface RuleActionData {
  type: string;
  field?: string;
  value?: unknown;
}

export interface InvoiceRule {
  id: number;
  churchId?: number;
  name: string;
  description?: string;
  conditions: RuleConditionData[];
  actions: RuleActionData[];
  priority: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRuleData {
  churchId?: number;
  name: string;
  description?: string;
  conditions: RuleConditionData[];
  actions: RuleActionData[];
  priority?: number;
  active?: boolean;
}

class InvoiceRulesApiClass {
  private baseUrl = '/api/invoices/rules';

  async getAll(churchId?: number) {
    const params = churchId ? `?churchId=${churchId}` : '';
    const response = await fetch(`${this.baseUrl}${params}`);
    if (!response.ok) throw new Error('Failed to fetch rules');
    return response.json();
  }

  async getOne(id: number) {
    const response = await fetch(`${this.baseUrl}/${id}`);
    if (!response.ok) throw new Error('Failed to fetch rule');
    return response.json();
  }

  async create(data: CreateRuleData) {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create rule');
    return response.json();
  }

  async update(id: number, data: Partial<CreateRuleData>) {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update rule');
    return response.json();
  }

  async delete(id: number) {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete rule');
    return response.json();
  }

  async toggle(id: number) {
    const response = await fetch(`${this.baseUrl}/${id}/toggle`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to toggle rule');
    return response.json();
  }
}

export const InvoiceRulesApi = new InvoiceRulesApiClass();
