import { users } from "@/drizzle/schema/users";
import { members } from "@/modules/members/db-schema/members"
import { incomes } from "@/modules/incomes/db-schema/incomes";
import { expenses } from "@/modules/expenses/db-schema/expenses";
import { donations } from "@/modules/donations/db-schema/donations";
import { churches } from "@/modules/churches/db-schema/churches";
import { events } from "@/modules/events/db-schema/events";
import { news } from "@/modules/news/db-schema/news";
import { notifications } from "@/drizzle/schema/notifications";
import { services } from "@/drizzle/schema/services";


/**
 * Interface for defining a template entity
 */
interface TemplateEntity {
  table: any;
  columns: string[];
  label: string;
  customVariables?: Record<string, string>;
}


/**
 * Extract column names from a Drizzle table
 * @param table
 */
function getTableColumns<T extends Record<string, any>>(table: T): string[] {
  return Object.keys(table).filter(key =>
    typeof table[key] === 'object' &&
    table[key].name !== undefined
  );
}

/**
 * Central registry of entities for templates
 */
export const TEMPLATE_ENTITIES: Record<string, TemplateEntity> = {
  user: {
    table: users,
    columns: getTableColumns(users),
    label: 'Usuario',
    customVariables: {
      'churchName': 'churchName',
      'resetUrl': 'resetUrl',
    }
  },
  member: {
    table: members,
    columns: getTableColumns(members),
    label: 'Miembro',
    customVariables: {
      'fullName': 'fullName',
      'churchName': 'churchName'
    }
  },
  event: {
    table: events,
    columns: getTableColumns(events),
    label: 'Evento',
    customVariables: {
      'eventDate': 'eventDate',
      'eventTime': 'eventTime',
      'memberName': 'memberName',
      'memberEmail': 'memberEmail',
      'churchName': 'churchName',
      'image': 'image',
    }
  },
  income: {
    table: incomes,
    columns: getTableColumns(incomes),
    label: 'Ingreso',
  },
  expense: {
    table: expenses,
    columns: getTableColumns(expenses),
    label: 'Gasto',
  },
  donation: {
    table: donations,
    columns: getTableColumns(donations),
    label: 'Donación',
    customVariables: {
      churchName: 'churchName',
      invoiceNumber: 'invoiceNumber',
      donorName: 'donorName',
      donorEmail: 'donorEmail',
      churchAddress: 'churchAddress',
    }
  },
  church: {
    table: churches,
    columns: getTableColumns(churches),
    label: 'Iglesia',
  },
  new: {
    table: news,
    columns: getTableColumns(news),
    label: 'Noticia',
    customVariables: {
      'churchName': 'churchName',
      'websiteUrl': 'websiteUrl',
      'image': 'image',
      'formattedDate': 'formattedDate',
      'memberName': 'memberName',
      'memberEmail': 'memberEmail',
    }
  },
  notification: {
    table: notifications,
    columns: getTableColumns(notifications),
    label: 'Notificación',
    customVariables: {
      actionUrl: 'actionUrl',
      churchName: 'churchName',
    }
  },
  service: {
    table: services,
    columns: getTableColumns(services),
    label: 'Servicio',
    customVariables: {
      churchLocation: 'churchLocation',
      memberName: 'memberName',
    }
  }
} as const;

export type EntityType = keyof typeof TEMPLATE_ENTITIES;