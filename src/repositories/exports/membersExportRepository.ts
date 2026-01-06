// repositories/membersExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { members } from '@/drizzle/schema';
import { db } from '@/drizzle/db';
import { sql, and } from 'drizzle-orm';

export class MembersExportRepository extends BaseExportRepository {
  protected table = members;
  protected joins = []; // No joins needed for members

  async getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    // Build select object
    const selectObject = this.buildSelectObject(entityConfig, customFields);

    // Add computed fields
    if (selectObject.fullName) {
      selectObject.fullName = sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("fullName");
    }
    if (selectObject.age && selectObject.birthDate) {
      selectObject.age = sql`YEAR(CURDATE()) - YEAR(${members.birthDate})`.as("age");
    }

    let query = db.select(selectObject).from(this.table);

    // Build where conditions
    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    // Add default ordering
    query = query.orderBy(members.lastName, members.firstName) as any;

    // Add pagination
    if (limit !== undefined) {
      query = query.limit(limit) as any;
    }
    if (offset !== undefined) {
      query = query.offset(offset) as any;
    }

    return await query;
  }

  protected getDbField(key: string): any {
    const fieldMap: Record<string, any> = {
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
      documentType: members.documentType,
      documentNumber: members.documentNumber,
      email: members.email,
      phone: members.phone,
      address: members.address,
      birthDate: members.birthDate,
      age: sql`YEAR(CURDATE()) - YEAR(${members.birthDate})`,
      gender: members.gender,
      maritalStatus: members.maritalStatus,
      membershipDate: members.membershipDate,
      baptized: members.baptized,
      baptismDate: members.baptismDate,
      spiritualLevel: members.spiritualLevel,
      isEmployee: members.isEmployee,
      employeeId: members.employeeId,
      position: members.position,
      department: members.department,
      hireDate: members.hireDate,
      salary: members.salary,
      employmentStatus: members.employmentStatus,
      skills: members.skills,
      availability: members.availability,
      emergencyContact: members.emergencyContact,
      status: members.status,
      notes: members.notes,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt,
      search: sql`CONCAT(${members.firstName}, ' ', ${members.lastName}, ' ', ${members.email}, ' ', ${members.documentNumber})`
    };

    return fieldMap[key];
  }
}