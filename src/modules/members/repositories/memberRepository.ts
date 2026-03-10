import { NewMember, members, memberTeams, teams, churches } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { getTotalCount, SearchCriteriaBuilder, SortOptions } from "@/lib/searchCriteriaBuilder";
import { db } from "@/drizzle/db";
import { and, eq, inArray, sql } from "drizzle-orm";
import { MySqlColumn } from "drizzle-orm/mysql-core";
import { PgColumn } from "drizzle-orm/pg-core";

class MemberRepositoryClass extends BaseRepository<typeof members, NewMember, any> {
  constructor() {
    super(members, members.id);
  }

  /**
   * Get all members with specific filter configuration and dynamic sorting
   * VERSIÓN OPTIMIZADA - Sin problema N+1
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string, churchIds?: number[] } = {},
    filterConfig: Record<string, { field: MySqlColumn | PgColumn; type: 'search' | 'exact' | 'in' }>,
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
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
      color: members.color,
      churchId: members.churchId,
      church: {
        id: churches.id,
        name: churches.name,
        address: churches.address,
        city: churches.city,
        email: churches.email,
        state: churches.state,
      },
      createdAt: sql`DATE_FORMAT(${members.createdAt}, '%d/%m/%Y %H:%I:%S %p')`.as("createdAt"),
      updatedAt: sql`DATE_FORMAT(${members.updatedAt}, '%d/%m/%Y %H:%I:%S %p')`.as("updatedAt"),
    })
      .from(this.table)
      .leftJoin(churches, eq(members.churchId, churches.id))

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
    return db.select({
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
      .where(inArray(memberTeams.memberId, memberIds));
  }

  /**
   * Método original para obtener teams de un solo miembro
   */
  async getTemasByMemberId(memberId: number) {
    const memberTeamsList = await db.query.memberTeams.findMany({
      where: (memberTeams, { eq }) => eq(memberTeams.memberId, memberId),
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

  async getTotalMembersCurrentMonth(churchIds: number[] = []): Promise<number> {
    const conditions = [
      sql`${members.status} = 'activo' AND MONTH(${members.createdAt}) = MONTH(CURDATE()) AND YEAR(${members.createdAt}) = YEAR(CURDATE())`
    ]

    if (churchIds) {
      conditions.push(inArray(members.churchId, churchIds))
    }

    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(
        and(...conditions)
      );

    return Number(result[0].count);
  }

  async getTotalMembersPreviousMonth(churchIds: number[] = []): Promise<number> {
    const conditions = [
      sql`${members.status} = 'activo' AND MONTH(${members.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${members.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
    ]

    if (churchIds) {
      conditions.push(inArray(members.churchId, churchIds))
    }

    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(
        and(...conditions)
      );

    return Number(result[0].count);
  }

  /**
   * Obtiene datos específicos para gráfico de área de crecimiento de miembros
   * @param year - Año a consultar (default: año actual)
   * @param months - Número de meses hacia atrás a mostrar (default: 6)
   * @param churchIds - IDs de las iglesias para filtrar
   */
  async getMemberGrowthChartData(year?: number, months: number = 6, churchIds: number[] = []): Promise<{
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string;
      borderColor: string;
      borderWidth: number;
      fill: boolean;
      tension: number;
    }>;
    chartData: Array<{
      month: string;
      members: number;
    }>;
    summary: {
      currentTotal: number;
      startingTotal: number;
      totalGrowth: number;
      growthPercentage: number;
      averageMonthlyGrowth: number;
      period: string;
    };
  }> {
    const growthData = await this.getMemberGrowthByMonth(year, months, churchIds);

    // Calcular estadísticas de resumen
    const currentTotal = growthData[growthData.length - 1]?.members || 0;
    const startingTotal = growthData[0]?.members || 0;
    const totalGrowth = currentTotal - startingTotal;
    const growthPercentage = startingTotal > 0 ? (totalGrowth / startingTotal) * 100 : 0;
    const averageMonthlyGrowth = totalGrowth / months;

    // Crear período descriptivo
    const firstMonth = growthData[0]?.month || '';
    const lastMonth = growthData[growthData.length - 1]?.month || '';
    const period = `${firstMonth} - ${lastMonth}`;

    return {
      labels: growthData.map(item => item.month),
      datasets: [{
        label: 'Miembros',
        data: growthData.map(item => item.members),
        backgroundColor: 'rgba(147, 51, 234, 0.3)', // Morado con transparencia como en la imagen
        borderColor: '#9333ea', // Morado sólido
        borderWidth: 2,
        fill: true,
        tension: 0.4 // Curva suave
      }],
      chartData: growthData.map(item => ({
        month: item.month,
        members: item.members,
        newMembers: item.newMembers
      })),
      summary: {
        currentTotal,
        startingTotal,
        totalGrowth,
        growthPercentage: Math.round(growthPercentage * 10) / 10,
        averageMonthlyGrowth: Math.round(averageMonthlyGrowth * 10) / 10,
        period
      }
    };
  }


  /**
   * Obtiene el crecimiento acumulativo de miembros por mes
   * @param year - Año a consultar (default: año actual)
   * @param months - Número de meses hacia atrás a mostrar (default: 6)
   * @param churchIds - IDs de las iglesias para filtrar
   */
  async getMemberGrowthByMonth(year?: number, months: number = 6, churchIds: number[] = []): Promise<Array<{
    month: string;
    members: number;
    newMembers: number;
    date: string;
  }>> {
    const targetYear = year || new Date().getFullYear();
    const isCurrentYear = targetYear === new Date().getFullYear();
    
    // Si es el año actual, mostramos los últimos 'months' meses
    // Si es un año pasado, mostramos los primeros 'months' meses (o podríamos mostrar todo el año)
    // Para mantener consistencia con el dashboard que pide "últimos 6 meses", usaremos targetYear
    const startDate = isCurrentYear 
      ? new Date(new Date().getFullYear(), new Date().getMonth() - (months - 1), 1)
      : new Date(targetYear, 0, 1); // Empezar desde Enero si es un año pasado

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const result = [];

    for (let i = 0; i < months; i++) {
      const monthDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth() + 1; // 1-12

      // Último día del mes
      const endOfMonth = new Date(year, month, 0);
      const endOfMonthStr = endOfMonth.toISOString().split('T')[0];

      const conditions = [
        sql`${members.status} = 'activo' AND DATE(${members.membershipDate}) <= ${endOfMonthStr}`
      ]

      const firstDayOfMonth = new Date(year, month - 1, 1).toISOString().split('T')[0];
      const conditions2 = [
        sql`${members.status} = 'activo' AND DATE(${members.membershipDate}) BETWEEN ${firstDayOfMonth} AND ${endOfMonthStr}`
      ]

      if (churchIds) {
        conditions.push(inArray(members.churchId, churchIds))
        conditions2.push(inArray(members.churchId, churchIds))
      }

      // Total acumulativo de miembros hasta el final de este mes
      const totalMembersResult = await db.select({
        count: sql`COUNT(*)`.as('count')
      })
        .from(this.table)
        .where(
          and(...conditions)
        );

      // Nuevos miembros en este mes específico


      const newMembersResult = await db.select({
        count: sql`COUNT(*)`.as('count')
      })
        .from(this.table)
        .where(
          and(...conditions2)
        );

      result.push({
        month: monthNames[month - 1],
        members: Number(totalMembersResult[0].count),
        newMembers: Number(newMembersResult[0].count),
        date: `${year}-${month.toString().padStart(2, '0')}`
      });
    }

    return result;
  }

  async field(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' | 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: members.id,
      fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
      email: members.email,
      firstName: members.firstName,
      lastName: members.lastName,
      documentType: members.documentType,
      documentNumber: members.documentNumber,
      color: members.color
    }).from(this.table);

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }

  /**
   * Obtiene miembros que cumplen años en las fechas indicadas, agrupados por iglesia
   * @param dates - Arreglo de fechas a evaluar. Acepta formato 'YYYY-MM-DD' o 'MM-DD'.
   * @param churchIds - Opcional: IDs de iglesias para filtrar
   */
  async getBirthdayMembersByChurch(dates: string[], churchIds?: number[]) {
    if (!dates || dates.length === 0) return [] as Array<any>;

    // Normalizamos a MM-DD
    const mmddList = dates
      .map(d => {
        // Soporta 'YYYY-MM-DD' o 'MM-DD'
        const parts = d.split('-');
        if (parts.length === 3) {
          return `${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
        } else if (parts.length === 2) {
          return `${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
        return d;
      })
      .filter(Boolean);

    if (mmddList.length === 0) return [] as Array<any>;

    const conditions: any[] = [
      sql`${members.status} = 'activo' AND DATE_FORMAT(${members.birthDate}, '%m-%d') IN (${sql.join(mmddList.map(v => sql`${v}`), sql`, `)})`
    ];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(members.churchId, churchIds));
    }

    const rows = await db.select({
      member: {
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
        birthDate: sql`DATE_FORMAT(${members.birthDate}, '%Y-%m-%d')`.as('birthDate'),
        age: sql`TIMESTAMPDIFF(YEAR, ${members.birthDate}, CURDATE())`.as('age'),
      },
      church: {
        id: churches.id,
        name: churches.name,
        address: churches.address,
        city: churches.city,
        email: churches.email,
        state: churches.state,
      }
    })
      .from(this.table)
      .leftJoin(churches, eq(members.churchId, churches.id))
      .where(and(...conditions))
      .orderBy(churches.name, members.firstName, members.lastName);

    // Agrupar por iglesia
    const map = new Map<number, { church: any; members: any[] }>();
    for (const r of rows) {
      if (!r.church) continue;
      const key = r.church.id;
      if (!map.has(key)) {
        map.set(key, { church: r.church, members: [] });
      }
      map.get(key)!.members.push(r.member);
    }

    return Array.from(map.values());
  }

}

export const MemberRepository = new MemberRepositoryClass();