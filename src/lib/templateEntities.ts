import {users} from "@/drizzle/schema/users";
import {members} from "@/drizzle/schema/members"
import {incomes} from "@/drizzle/schema/incomes";
import {expenses} from "@/drizzle/schema/expenses";
import {donations} from "@/drizzle/schema/donations";
import {churches} from "@/drizzle/schema/churches";


/**
 * Interface for defining a template entity
 */
interface TemplateEntity {
  table: any;
  columns: string[];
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
    customVariables: {
      'firstName': 'nombre',
      'lastName': 'apellido',
      'email': 'email',
      'phone': 'telefono'
    }
  },
  member: {
    table: members,
    columns: getTableColumns(members),
    customVariables: {
      'firstName': 'nombre',
      'lastName': 'apellido',
      'email': 'email',
      'phone': 'telefono',
      'birthDate': 'fecha_nacimiento',
      'membershipDate': 'fecha_membresia'
    }
  },
  income: {
    table: incomes,
    columns: getTableColumns(incomes),
  },
  expense: {
    table: expenses,
    columns: getTableColumns(expenses),
  },
  donation: {
    table: donations,
    columns: getTableColumns(donations),
  },
  church: {
    table: churches,
    columns: getTableColumns(churches),
  },
} as const;

export type EntityType = keyof typeof TEMPLATE_ENTITIES;