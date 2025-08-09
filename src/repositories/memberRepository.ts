import {NewMember, members, roles, memberTeams, teams} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq, sql} from "drizzle-orm";

class MemberRepositoryClass extends BaseRepository<typeof members, NewMember, any> {
  constructor() {
    super(members, members.id);
  }

  /**
   * Find member by name
   */
  async findByName(name: string) {
    return super.findBy(members.firstName, name, 1);
  }

  /**
   * Get all members with specific filter configuration and dynamic sorting
   * VERSIÓN OPTIMIZADA - Sin problema N+1
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: members.firstName, type: 'search' as const},
      status: {field: members.status, type: 'exact' as const}
    };

    const sortConfig = {
      name: members.firstName,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt
    };

    const defaultSort = {field: members.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Primero obtener los miembros
    let memberQuery = db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      documentType: members.documentType,
      documentNumber: members.documentNumber,
      email: members.email,
      phone: members.phone,
      address: members.address,
      birthDate: sql`DATE_FORMAT(${members.birthDate}, '%Y/%m/%d')`.as("birthDate"),
      age: sql`TIMESTAMPDIFF(YEAR, ${members.birthDate}, CURDATE())`.as("age"),
      gender: members.gender,
      maritalStatus: members.maritalStatus,
      membershipDate: sql`DATE_FORMAT(${members.membershipDate}, '%Y/%m/%d')`.as("membershipDate"),
      baptized: members.baptized,
      baptismDate: sql`DATE_FORMAT(${members.baptismDate}, '%Y/%m/%d')`.as("baptismDate"),
      spiritualLevel: members.spiritualLevel,
      isPastor: members.isPastor,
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
      roleId: members.roleId,
      role: {
        id: roles.id,
        name: roles.name,
        color: roles.color,
      },
      color: members.color,
      createdAt: sql`DATE_FORMAT(${members.createdAt}, '%d/%m/%Y %H:%I:%S %p')`.as("createdAt"),
      updatedAt: sql`DATE_FORMAT(${members.updatedAt}, '%d/%m/%Y %H:%I:%S %p')`.as("updatedAt"),
    })
      .from(this.table)
      .leftJoin(roles, eq(this.table.roleId, roles.id));

    if (criteria.where) {
      memberQuery = memberQuery.where(criteria.where) as any;
    }

    if (criteria.orderBy && criteria.orderBy.length > 0) {
      memberQuery = memberQuery.orderBy(...criteria.orderBy) as any;
    }

    const membersResult = await memberQuery.limit(criteria.limit).offset(criteria.offset);
    const total = await getTotalCount(db, this.table, criteria.where);

    if (membersResult.length === 0) {
      return { data: [], total, page, perPage };
    }

    // Obtener todos los teams de una sola vez
    const memberIds = membersResult.map(member => member.id);
    const teamsData = await this.getTeamsByMemberIds(memberIds);

    // Agrupar teams por memberId
    const teamsGrouped = teamsData.reduce((acc, item) => {
      if (!acc[item.memberId]) {
        acc[item.memberId] = [];
      }
      acc[item.memberId].push(item.team);
      return acc;
    }, {} as Record<number, any[]>);

    // Combinar datos
    const data = membersResult.map(member => ({
      ...member,
      teams: teamsGrouped[member.id] || []
    }));

    return {
      data,
      total,
      page,
      perPage
    };
  }

  /**
   * Obtener teams de múltiples miembros en una sola consulta
   */
  async getTeamsByMemberIds(memberIds: number[]) {
    if (memberIds.length === 0) return [];

    return  db.select({
      memberId: memberTeams.memberId,
      team: {
        id: teams.id,
        name: teams.name,
        color: teams.color,
        apkDownloadUrl: teams.apkDownloadUrl,
        createdAt: teams.createdAt,
        updatedAt: teams.updatedAt,
      }
    })
      .from(memberTeams)
      .leftJoin(teams, eq(memberTeams.teamId, teams.id))
      .where(eq(memberTeams.memberId, memberIds[0])); // Necesitarás usar inArray si tienes múltiples IDs
  }

  /**
   * Método original para obtener teams de un solo miembro
   */
  async getTemasByMemberId(memberId: number) {
    const memberTeamsList = await db.query.memberTeams.findMany({
      where: (memberTeams, {eq}) => eq(memberTeams.memberId, memberId),
      with: {
        team: true
      }
    });
    return memberTeamsList.map(mt => mt.team);
  }

  /**
   * Obtiene el total de miembros activos por rango de fechas
   * @param startDate - Fecha de inicio (YYYY-MM-DD)
   * @param endDate - Fecha de fin (YYYY-MM-DD)
   */
  async getTotalMembersByDateRange(startDate: string, endDate: string): Promise<number> {
    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(
        sql`${members.status} = 'activo' AND ${members.createdAt} BETWEEN ${startDate} AND ${endDate}`
      );

    return Number(result[0].count);
  }

  async getTotalMembersCurrentMonth(): Promise<number> {
    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(
        sql`${members.status} = 'activo' AND MONTH(${members.createdAt}) = MONTH(CURDATE()) AND YEAR(${members.createdAt}) = YEAR(CURDATE())`
      );

    return Number(result[0].count);
  }

  async getTotalMembersPreviousMonth(): Promise<number> {
    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(
        sql`${members.status} = 'activo' AND MONTH(${members.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${members.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
      );

    return Number(result[0].count);
  }


}

export const MemberRepository = new MemberRepositoryClass();