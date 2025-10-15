// FinancialRepository.ts - Nuevo repository para estadísticas financieras
import { db } from "@/drizzle/db";
import {sql, gte, lte, and, eq, inArray} from "drizzle-orm";
import { incomes, expenses, incomeCategories, expenseCategories } from "@/drizzle/schema";
import {MySqlTableWithColumns} from "drizzle-orm/mysql-core";

class FinancialRepositoryClass {

  /**
   * Obtiene ingresos totales por mes en un año específico
   * @param churchIds - IDs de iglesias para filtrar los ingresos (default: todas las iglesias)
   * @param year - Año a consultar (default: año actual)
   */
  async getMonthlyIncomes(churchIds: number[] | undefined, year?: number): Promise<Array<{
    month: number;
    monthName: string;
    total: number;
  }>> {
    const targetYear = year || new Date().getFullYear();

    const conditions = [
      sql`YEAR(${incomes.date}) = ${targetYear}`,
    ]

    if (churchIds) {
      conditions.push(inArray(incomes.churchId, churchIds))
    }

    const result = await db.select({
      month: sql`MONTH(${incomes.date})`.as('month'),
      total: sql`COALESCE(SUM(${incomes.amount}), 0)`.as('total')
    })
      .from(incomes)
      .where(and(...conditions))
      .groupBy(sql`MONTH(${incomes.date})`)
      .orderBy(sql`MONTH(${incomes.date})`);

    const monthNames = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    // Crear array completo de 12 meses con valores 0 para meses sin datos
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const existingData = result.find(item => Number(item.month) === month);

      return {
        month,
        monthName: monthNames[index],
        total: existingData ? Number(existingData.total) : 0
      };
    });

    return monthlyData;
  }

  /**
   * Obtiene gastos totales por mes en un año específico
   * @param year - Año a consultar (default: año actual)
   */
  async getMonthlyExpenses(churchIds: number[] | undefined, year?: number): Promise<Array<{
    month: number;
    monthName: string;
    total: number;
  }>> {
    const targetYear = year || new Date().getFullYear();

    const conditions = [
      sql`YEAR(${expenses.date}) = ${targetYear}`
    ];

    if (churchIds) {
      conditions.push(inArray(expenses.churchId, churchIds))
    }

    const result = await db.select({
      month: sql`MONTH(${expenses.date})`.as('month'),
      total: sql`COALESCE(SUM(${expenses.amount}), 0)`.as('total')
    })
      .from(expenses)
      .where(and(...conditions))
      .groupBy(sql`MONTH(${expenses.date})`)
      .orderBy(sql`MONTH(${expenses.date})`);

    const monthNames = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    // Crear array completo de 12 meses con valores 0 para meses sin datos
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const existingData = result.find(item => Number(item.month) === month);

      return {
        month,
        monthName: monthNames[index],
        total: existingData ? Number(existingData.total) : 0
      };
    });

    return monthlyData;
  }

  /**
   * Obtiene comparación completa de ingresos vs gastos por mes
   * @param churchIds - IDs de iglesias para filtrar los datos (default: todas las iglesias)
   * @param year - Año a consultar (default: año actual)
   */
  async getMonthlyIncomeVsExpenses(churchIds: number[] | undefined, year?: number): Promise<Array<{
    month: number;
    monthName: string;
    monthShort: string;
    incomes: number;
    expenses: number;
    difference: number;
    isProfit: boolean;
    formattedIncomes: string;
    formattedExpenses: string;
    formattedDifference: string;
  }>> {
    const [monthlyIncomes, monthlyExpenses] = await Promise.all([
      this.getMonthlyIncomes(churchIds, year),
      this.getMonthlyExpenses(churchIds, year)
    ]);

    const monthNamesShort = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    const monthNamesFull = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    return monthlyIncomes.map((incomeData, index) => {
      const expenseData = monthlyExpenses[index];
      const difference = incomeData.total - expenseData.total;

      return {
        month: incomeData.month,
        monthName: monthNamesFull[index],
        monthShort: monthNamesShort[index],
        incomes: incomeData.total,
        expenses: expenseData.total,
        difference,
        isProfit: difference >= 0,
        formattedIncomes: this.formatCurrency(incomeData.total),
        formattedExpenses: this.formatCurrency(expenseData.total),
        formattedDifference: this.formatCurrency(Math.abs(difference))
      };
    });
  }

  /**
   * Obtiene datos específicos para el gráfico de barras
   * @param churchIds - IDs de iglesias para filtrar los datos (default: todas las iglesias)
   * @param year - Año a consultar (default: año actual)
   */
  async getChartData(churchIds: number[] | undefined, year?: number): Promise<{
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string;
      borderColor: string;
      borderWidth: number;
    }>;
    tooltipData: Array<{
      month: string;
      incomes: number;
      expenses: number;
      difference: string;
      isProfit: boolean;
    }>;
  }> {
    const monthlyData = await this.getMonthlyIncomeVsExpenses(churchIds, year);

    return {
      labels: monthlyData.map(item => item.monthShort),
      datasets: [
        {
          label: 'Gastos',
          data: monthlyData.map(item => item.expenses),
          backgroundColor: '#ef4444', // rojo para gastos
          borderColor: '#dc2626',
          borderWidth: 1
        },
        {
          label: 'Ingresos',
          data: monthlyData.map(item => item.incomes),
          backgroundColor: '#10b981', // verde para ingresos
          borderColor: '#059669',
          borderWidth: 1
        }
      ],
      tooltipData: monthlyData.map(item => ({
        month: item.monthName,
        incomes: item.incomes,
        expenses: item.expenses,
        difference: item.formattedDifference,
        isProfit: item.isProfit
      }))
    };
  }

  /**
   * Obtiene totales del año actual
   */
  async getYearlyTotals(churchIds: number[] | undefined, year?: number): Promise<{
    totalIncomes: number;
    totalExpenses: number;
    netIncome: number;
    isProfit: boolean;
    formattedTotalIncomes: string;
    formattedTotalExpenses: string;
    formattedNetIncome: string;
  }> {
    const targetYear = year || new Date().getFullYear();
    /*const conditionsA = [
      sql`YEAR(${incomes.date}) = ${targetYear}`
    ]

    const conditionsB = [
      sql`YEAR(${expenses.date}) = ${targetYear}`
    ]
    if (churchIds) {
      conditionsA.push(inArray(incomes.churchId, churchIds))
      conditionsB.push(inArray(expenses.churchId, churchIds))
    }*/

    const getTotalByYear = async (table:  MySqlTableWithColumns<any>) => {
      return db.select({
        total: sql`COALESCE(SUM(${table.amount}), 0)`.as('total')
      })
        .from(table)
        .where(and(
          sql`YEAR(${table.date}) = ${targetYear}`,
          ...(churchIds ? [inArray(table.churchId, churchIds)] : [])
        ));
    }

    const [incomesResult, expensesResult] = await Promise.all([
     /* db.select({
        total: sql`COALESCE(SUM(${incomes.amount}), 0)`.as('total')
      })
        .from(incomes)
        .where(and(...conditionsA)),

      db.select({
        total: sql`COALESCE(SUM(${expenses.amount}), 0)`.as('total')
      })
        .from(expenses)
        .where(and(...conditionsB))*/
      getTotalByYear(incomes),
      getTotalByYear(expenses)
    ]);

    const totalIncomes = Number(incomesResult[0]?.total || 0);
    const totalExpenses = Number(expensesResult[0]?.total || 0);
    const netIncome = totalIncomes - totalExpenses;

    return {
      totalIncomes,
      totalExpenses,
      netIncome,
      isProfit: netIncome >= 0,
      formattedTotalIncomes: this.formatCurrency(totalIncomes),
      formattedTotalExpenses: this.formatCurrency(totalExpenses),
      formattedNetIncome: this.formatCurrency(Math.abs(netIncome))
    };
  }

  /**
   * Obtiene ingresos por categoría en un período
   * @param startDate - Fecha inicio (YYYY-MM-DD)
   * @param endDate - Fecha fin (YYYY-MM-DD)
   */
  async getIncomesByCategory(startDate?: Date, endDate?: Date): Promise<Array<{
    categoryId: number;
    categoryName: string;
    total: number;
    count: number;
    percentage: number;
    formattedTotal: string;
  }>> {
    let query = db.select({
      categoryId: incomeCategories.id,
      categoryName: incomeCategories.name,
      total: sql`COALESCE(SUM(${incomes.amount}), 0)`.as('total'),
      count: sql`COUNT(${incomes.id})`.as('count')
    })
      .from(incomeCategories)
      .leftJoin(incomes, eq(incomeCategories.id, incomes.categoryId));

    if (startDate && endDate) {
      query = query.where(
        and(
          gte(incomes.date, startDate),
          lte(incomes.date, endDate)
        )
      ) as any;
    }

    const result = await query
      .groupBy(incomeCategories.id, incomeCategories.name)
      .orderBy(sql`total DESC`);

    const totalAmount = result.reduce((sum, item) => sum + Number(item.total), 0);

    return result.map(item => {
      const total = Number(item.total);
      return {
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        total,
        count: Number(item.count),
        percentage: totalAmount > 0 ? (total / totalAmount) * 100 : 0,
        formattedTotal: this.formatCurrency(total)
      };
    });
  }

  /**
   * Obtiene gastos por categoría en un período
   * @param startDate - Fecha inicio (YYYY-MM-DD)
   * @param endDate - Fecha fin (YYYY-MM-DD)
   */
  async getExpensesByCategory(startDate?: Date, endDate?: Date): Promise<Array<{
    categoryId: number;
    categoryName: string;
    total: number;
    count: number;
    percentage: number;
    formattedTotal: string;
  }>> {
    let query = db.select({
      categoryId: expenseCategories.id,
      categoryName: expenseCategories.name,
      total: sql`COALESCE(SUM(${expenses.amount}), 0)`.as('total'),
      count: sql`COUNT(${expenses.id})`.as('count')
    })
      .from(expenseCategories)
      .leftJoin(expenses, eq(expenseCategories.id, expenses.categoryId));

    if (startDate && endDate) {
      query = query.where(
        and(
          gte(expenses.date, startDate),
          lte(expenses.date, endDate)
        )
      ) as any;
    }

    const result = await query
      .groupBy(expenseCategories.id, expenseCategories.name)
      .orderBy(sql`total DESC`);

    const totalAmount = result.reduce((sum, item) => sum + Number(item.total), 0);

    return result.map(item => {
      const total = Number(item.total);
      return {
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        total,
        count: Number(item.count),
        percentage: totalAmount > 0 ? (total / totalAmount) * 100 : 0,
        formattedTotal: this.formatCurrency(total)
      };
    });
  }

  /**
   * Obtiene la distribución de ingresos por categoría para gráfico de dona/pie
   * @param year - Año a consultar (default: año actual)
   * @param startDate - Fecha inicio opcional (YYYY-MM-DD)
   * @param endDate - Fecha fin opcional (YYYY-MM-DD)
   */
  async getIncomeDistribution(year?: number, startDate?: string, endDate?: string): Promise<{
    categories: Array<{
      id: number;
      name: string;
      amount: number;
      percentage: number;
      color: string;
      formattedAmount: string;
    }>;
    total: number;
    formattedTotal: string;
  }> {
    let whereConditions = [];

    if (year) {
      whereConditions.push(sql`YEAR(${incomes.date}) = ${year}`);
    }

    if (startDate && endDate) {
      whereConditions.push(sql`${incomes.date} BETWEEN ${startDate} AND ${endDate}`);
    }

    const result = await db.select({
      categoryId: incomeCategories.id,
      categoryName: incomeCategories.name,
      categoryColor: incomeCategories.color,
      total: sql`COALESCE(SUM(${incomes.amount}), 0)`.as('total'),
      count: sql`COUNT(${incomes.id})`.as('count')
    })
      .from(incomeCategories)
      .leftJoin(incomes, eq(incomeCategories.id, incomes.categoryId))
      .where(
        whereConditions.length > 0
          ? sql`${whereConditions.join(' AND ')}`
          : sql`1 = 1`
      )
      .groupBy(incomeCategories.id, incomeCategories.name, incomeCategories.color)
      .orderBy(sql`total DESC`);

    const totalAmount = result.reduce((sum, item) => sum + Number(item.total), 0);

    // Colores por defecto si no están definidos en la base de datos
    const defaultColors = [
      '#10b981', // Verde (Diezmos)
      '#f59e0b', // Naranja/Amarillo (Eventos)
      '#3b82f6', // Azul (Ofrendas)
      '#ef4444', // Rojo (Otros)
      '#8b5cf6', // Morado
      '#06b6d4', // Cyan
      '#84cc16', // Lima
      '#f97316'  // Orange
    ];

    const categories = result
      .filter(item => Number(item.total) > 0) // Solo mostrar categorías con ingresos
      .map((item, index) => {
        const amount = Number(item.total);
        const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;

        return {
          id: item.categoryId,
          name: item.categoryName,
          amount,
          percentage: Math.round(percentage * 10) / 10, // Redondear a 1 decimal
          color: item.categoryColor || defaultColors[index % defaultColors.length],
          formattedAmount: this.formatCurrency(amount)
        };
      });

    return {
      categories,
      total: totalAmount,
      formattedTotal: this.formatCurrency(totalAmount)
    };
  }

  /**
   * Obtiene datos específicos para gráfico de dona/pie (Chart.js)
   * @param year - Año a consultar (default: año actual)
   * @param startDate - Fecha inicio opcional (YYYY-MM-DD)
   * @param endDate - Fecha fin opcional (YYYY-MM-DD)
   */
  async getPieChartData(year?: number, startDate?: string, endDate?: string): Promise<{
    labels: string[];
    datasets: Array<{
      data: number[];
      backgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }>;
    tooltipData: Array<{
      category: string;
      amount: string;
      percentage: number;
      count: number;
    }>;
    legend: Array<{
      name: string;
      color: string;
      percentage: string;
      amount: string;
    }>;
    summary: {
      total: string;
      categoriesCount: number;
    };
  }> {
    const distribution = await this.getIncomeDistribution(year, startDate, endDate);

    return {
      labels: distribution.categories.map(cat => cat.name),
      datasets: [{
        data: distribution.categories.map(cat => cat.amount),
        backgroundColor: distribution.categories.map(cat => cat.color),
        borderColor: distribution.categories.map(cat => this.adjustColorBrightness(cat.color, -20)),
        borderWidth: 2
      }],
      tooltipData: distribution.categories.map(cat => ({
        category: cat.name,
        amount: cat.formattedAmount,
        percentage: cat.percentage,
        count: 0 // Puedes agregar conteo si lo necesitas
      })),
      legend: distribution.categories.map(cat => ({
        name: cat.name,
        color: cat.color,
        percentage: `${cat.percentage}%`,
        amount: cat.formattedAmount
      })),
      summary: {
        total: distribution.formattedTotal,
        categoriesCount: distribution.categories.length
      }
    };
  }

  /**
   * Obtiene la comparación de distribución entre dos períodos
   * @param currentYear - Año actual
   * @param previousYear - Año anterior para comparar
   */
  async getDistributionComparison(currentYear?: number, previousYear?: number): Promise<{
    current: any;
    previous: any;
    comparison: Array<{
      categoryName: string;
      currentPercentage: number;
      previousPercentage: number;
      growthPercentage: number;
      growthText: string;
    }>;
  }> {
    const current = await this.getIncomeDistribution(currentYear);
    const previous = await this.getIncomeDistribution(previousYear);

    const comparison = current.categories.map(currentCat => {
      const previousCat = previous.categories.find(prev => prev.name === currentCat.name);
      const previousPercentage = previousCat ? previousCat.percentage : 0;

      let growthPercentage = 0;
      let growthText = '';

      if (previousPercentage === 0) {
        growthPercentage = currentCat.percentage > 0 ? 100 : 0;
        growthText = currentCat.percentage > 0 ? 'Nueva categoría' : 'Sin datos';
      } else {
        growthPercentage = ((currentCat.percentage - previousPercentage) / previousPercentage) * 100;
        if (growthPercentage > 0) {
          growthText = `+${growthPercentage.toFixed(1)}%`;
        } else if (growthPercentage < 0) {
          growthText = `${growthPercentage.toFixed(1)}%`;
        } else {
          growthText = 'Sin cambios';
        }
      }

      return {
        categoryName: currentCat.name,
        currentPercentage: currentCat.percentage,
        previousPercentage,
        growthPercentage: Math.round(growthPercentage * 10) / 10,
        growthText
      };
    });

    return {
      current,
      previous,
      comparison
    };
  }

  /**
   * Obtiene el top de categorías por ingresos en un período
   * @param limit - Número máximo de categorías a retornar
   * @param year - Año a consultar
   */
  async getTopIncomeCategories(limit: number = 5, year?: number): Promise<Array<{
    rank: number;
    categoryName: string;
    amount: number;
    percentage: number;
    formattedAmount: string;
    color: string;
  }>> {
    const distribution = await this.getIncomeDistribution(year);

    return distribution.categories
      .slice(0, limit)
      .map((category, index) => ({
        rank: index + 1,
        categoryName: category.name,
        amount: category.amount,
        percentage: category.percentage,
        formattedAmount: category.formattedAmount,
        color: category.color
      }));
  }

  /**
   * Obtiene estadísticas detalladas de una categoría específica
   * @param categoryId - ID de la categoría
   * @param year - Año a consultar
   */
  async getCategoryDetailedStats(categoryId: number, year?: number): Promise<{
    category: {
      id: number;
      name: string;
      color: string;
    };
    monthlyData: Array<{
      month: number;
      monthName: string;
      amount: number;
      count: number;
      formattedAmount: string;
    }>;
    yearlyTotal: number;
    formattedYearlyTotal: string;
    averageMonthly: number;
    formattedAverageMonthly: string;
  }> {
    const targetYear = year || new Date().getFullYear();

    // Obtener información de la categoría
    const categoryInfo = await db.select({
      id: incomeCategories.id,
      name: incomeCategories.name,
      color: incomeCategories.color
    })
      .from(incomeCategories)
      .where(eq(incomeCategories.id, categoryId))
      .limit(1);

    if (categoryInfo.length === 0) {
      throw new Error('Categoría no encontrada');
    }

    // Obtener datos mensuales
    const monthlyResult = await db.select({
      month: sql`MONTH(${incomes.date})`.as('month'),
      amount: sql`COALESCE(SUM(${incomes.amount}), 0)`.as('amount'),
      count: sql`COUNT(${incomes.id})`.as('count')
    })
      .from(incomes)
      .where(
        and(
          eq(incomes.categoryId, categoryId),
          sql`YEAR(${incomes.date}) = ${targetYear}`
        )
      )
      .groupBy(sql`MONTH(${incomes.date})`)
      .orderBy(sql`MONTH(${incomes.date})`);

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    // Crear array completo de 12 meses
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const existingData = monthlyResult.find(item => Number(item.month) === month);
      const amount = existingData ? Number(existingData.amount) : 0;

      return {
        month,
        monthName: monthNames[index],
        amount,
        count: existingData ? Number(existingData.count) : 0,
        formattedAmount: this.formatCurrency(amount)
      };
    });

    const yearlyTotal = monthlyData.reduce((sum, month) => sum + month.amount, 0);
    const averageMonthly = yearlyTotal / 12;

    return {
      category: {
        id: categoryInfo[0].id,
        name: categoryInfo[0].name,
        color: categoryInfo[0].color || '#10b981'
      },
      monthlyData,
      yearlyTotal,
      formattedYearlyTotal: this.formatCurrency(yearlyTotal),
      averageMonthly,
      formattedAverageMonthly: this.formatCurrency(averageMonthly)
    };
  }

  // ==========================================
  // MÉTODOS PARA DONACIONES Y CAMPAÑAS
  // ==========================================

  /**
   * Obtiene la distribución de donaciones por categoría de campaña para gráfico de dona/pie
   * @param churchIds - IDs de iglesias para filtrar los datos (default: todas las iglesias)
   * @param year - Año a consultar (default: año actual)
   * @param startDate - Fecha inicio opcional (YYYY-MM-DD)
   * @param endDate - Fecha fin opcional (YYYY-MM-DD)
   */
  async getDonationDistributionByCategory(
    churchIds: number[] | undefined,
    year?: number,
    startDate?: string,
    endDate?: string
  ): Promise<{
    categories: Array<{
      id: number;
      name: string;
      amount: number;
      percentage: number;
      color: string;
      formattedAmount: string;
      donationCount: number;
      campaignCount: number;
    }>;
    total: number;
    formattedTotal: string;
  }> {
    // Importar las tablas de donaciones
    const { donations, donationCampaigns, donationCampaignCategories } = await import('@/drizzle/schema');

    let whereConditions = [];

    if (year) {
      whereConditions.push(sql`YEAR(${donations.date}) = ${year}`);
    }

    if (startDate && endDate) {
      whereConditions.push(sql`${donations.date} BETWEEN ${startDate} AND ${endDate}`);
    }

    if (churchIds) {
      whereConditions.push(inArray(donationCampaigns.churchId, churchIds));
    }

    const result = await db.select({
      categoryId: donationCampaignCategories.id,
      categoryName: donationCampaignCategories.name,
      categoryColor: donationCampaignCategories.color,
      totalAmount: sql`COALESCE(SUM(${donations.amount}), 0)`.as('totalAmount'),
      donationCount: sql`COUNT(${donations.id})`.as('donationCount'),
      campaignCount: sql`COUNT(DISTINCT ${donationCampaigns.id})`.as('campaignCount')
    })
      .from(donationCampaignCategories)
      .leftJoin(donationCampaigns, eq(donationCampaignCategories.id, donationCampaigns.categoryId))
      .leftJoin(donations, eq(donationCampaigns.id, donations.campaignId))
      .where(
        whereConditions.length > 0
          ? sql`${whereConditions.join(' AND ')}`
          : sql`1 = 1`
      )
      .groupBy(
        donationCampaignCategories.id,
        donationCampaignCategories.name,
        donationCampaignCategories.color
      )
      .orderBy(sql`totalAmount DESC`);

    const totalAmount = result.reduce((sum, item) => sum + Number(item.totalAmount), 0);

    // Colores por defecto si no están definidos en la base de datos
    const defaultColors = [
      '#10b981', // Verde (Diezmos)
      '#f59e0b', // Naranja/Amarillo (Eventos)
      '#3b82f6', // Azul (Ofrendas)
      '#ef4444', // Rojo (Otros)
      '#8b5cf6', // Morado
      '#06b6d4', // Cyan
      '#84cc16', // Lima
      '#f97316'  // Orange
    ];

    const categories = result
      .filter(item => Number(item.totalAmount) > 0) // Solo mostrar categorías con donaciones
      .map((item, index) => {
        const amount = Number(item.totalAmount);
        const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;

        return {
          id: item.categoryId,
          name: item.categoryName,
          amount,
          percentage: Math.round(percentage * 10) / 10, // Redondear a 1 decimal
          color: item.categoryColor || defaultColors[index % defaultColors.length],
          formattedAmount: this.formatCurrency(amount),
          donationCount: Number(item.donationCount),
          campaignCount: Number(item.campaignCount)
        };
      });

    return {
      categories,
      total: totalAmount,
      formattedTotal: this.formatCurrency(totalAmount)
    };
  }

  /**
   * Obtiene datos específicos para gráfico de dona/pie de donaciones (Chart.js)
   * @param churchIds - IDs de iglesias para filtrar los datos (default: todas las iglesias)
   * @param year - Año a consultar (default: año actual)
   * @param startDate - Fecha inicio opcional (YYYY-MM-DD)
   * @param endDate - Fecha fin opcional (YYYY-MM-DD)
   */
  async getDonationPieChartData(
    churchIds: number[] | undefined,
    year?: number,
    startDate?: string,
    endDate?: string
  ): Promise<{
    labels: string[];
    datasets: Array<{
      data: number[];
      backgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }>;
    tooltipData: Array<{
      category: string;
      amount: number;
      percentage: number;
      donationCount: number;
      campaignCount: number;
      fill: string
    }>;
    legend: Array<{
      name: string;
      color: string;
      percentage: string;
      amount: string;
    }>;
    summary: {
      total: string;
      categoriesCount: number;
      totalDonations: number;
      totalCampaigns: number;
    };
  }> {
    const distribution = await this.getDonationDistributionByCategory(churchIds, year, startDate, endDate);

    const totalDonations = distribution.categories.reduce((sum, cat) => sum + cat.donationCount, 0);
    const totalCampaigns = distribution.categories.reduce((sum, cat) => sum + cat.campaignCount, 0);

    return {
      labels: distribution.categories.map(cat => cat.name),
      datasets: [{
        data: distribution.categories.map(cat => cat.amount),
        backgroundColor: distribution.categories.map(cat => cat.color),
        borderColor: distribution.categories.map(cat => this.adjustColorBrightness(cat.color, -20)),
        borderWidth: 2
      }],
      tooltipData: distribution.categories.map(cat => ({
        category: cat.name,
        amount: cat.amount,
        percentage: cat.percentage,
        donationCount: cat.donationCount,
        campaignCount: cat.campaignCount,
        fill: cat.color
      })),
      legend: distribution.categories.map(cat => ({
        name: cat.name,
        color: cat.color,
        percentage: `${cat.percentage}%`,
        amount: cat.formattedAmount
      })),
      summary: {
        total: distribution.formattedTotal,
        categoriesCount: distribution.categories.length,
        totalDonations,
        totalCampaigns
      }
    };
  }

  /**
   * Obtiene las campañas más exitosas por recaudación
   * @param churchIds - IDs de las iglesias para filtrar
   * @param limit - Número máximo de campañas a retornar
   * @param year - Año a consultar
   */
  async getTopCampaignsByRaised(churchIds: number[] | undefined,limit: number = 5, year?: number): Promise<Array<{
    rank: number;
    campaignId: number;
    campaignName: string;
    categoryName: string;
    goal: number;
    totalRaised: number;
    goalProgress: number;
    donationCount: number;
    formattedGoal: string;
    formattedTotalRaised: string;
    color: string;
  }>> {
    const { donations, donationCampaigns, donationCampaignCategories } = await import('@/drizzle/schema');

    let whereConditions = [];
    if (year) {
      whereConditions.push(sql`YEAR(${donations.date}) = ${year}`);
    }

    if (churchIds) {
      whereConditions.push(inArray(donationCampaigns.churchId, churchIds))
    }

    const result = await db.select({
      campaignId: donationCampaigns.id,
      campaignName: donationCampaigns.name,
      categoryName: donationCampaignCategories.name,
      categoryColor: donationCampaignCategories.color,
      goal: donationCampaigns.goal,
      totalRaised: sql`COALESCE(SUM(${donations.amount}), 0)`.as('totalRaised'),
      donationCount: sql`COUNT(${donations.id})`.as('donationCount')
    })
      .from(donationCampaigns)
      .innerJoin(donationCampaignCategories, eq(donationCampaigns.categoryId, donationCampaignCategories.id))
      .leftJoin(donations, eq(donationCampaigns.id, donations.campaignId))
      .where(
        and(...whereConditions)
      )
      .groupBy(
        donationCampaigns.id,
        donationCampaigns.name,
        donationCampaignCategories.name,
        donationCampaignCategories.color,
        donationCampaigns.goal
      )
      .orderBy(sql`totalRaised DESC`)
      .limit(limit);

    return result.map((campaign, index) => {
      const goal = Number(campaign.goal);
      const totalRaised = Number(campaign.totalRaised);
      const goalProgress = goal > 0 ? (totalRaised / goal) * 100 : 0;

      return {
        rank: index + 1,
        campaignId: campaign.campaignId,
        campaignName: campaign.campaignName,
        categoryName: campaign.categoryName,
        goal,
        totalRaised,
        goalProgress: Math.round(goalProgress * 10) / 10,
        donationCount: Number(campaign.donationCount),
        formattedGoal: this.formatCurrency(goal),
        formattedTotalRaised: this.formatCurrency(totalRaised),
        color: campaign.categoryColor || '#10b981'
      };
    });
  }

  /**
   * Obtiene estadísticas generales de donaciones
   * @param churchIds - IDs de las iglesias para filtrar
   * @param year - Año a consultar
   */
  async getDonationGeneralStats(churchIds: number[] | undefined, year?: number): Promise<{
    totalDonations: number;
    totalAmount: number;
    averageDonation: number;
    activeCampaigns: number;
    completedGoals: number;
    topCategory: string;
    formattedTotalAmount: string;
    formattedAverageDonation: string;
  }> {
    const { donations, donationCampaigns, donationCampaignCategories } = await import('@/drizzle/schema');
    const targetYear = year || new Date().getFullYear();

    const conditions = [
      sql`YEAR(${donations.date}) = ${targetYear}`
    ];

    if (churchIds){
      conditions.push(inArray(donationCampaigns.churchId, churchIds))
    }

    // Estadísticas básicas
    const basicStats = await db.select({
      totalDonations: sql`COUNT(${donations.id})`.as('totalDonations'),
      totalAmount: sql`COALESCE(SUM(${donations.amount}), 0)`.as('totalAmount'),
      averageDonation: sql`COALESCE(AVG(${donations.amount}), 0)`.as('averageDonation')
    })
      .from(donations)
      .leftJoin(donationCampaigns, eq(donations.campaignId, donationCampaigns.id))
      .where(and(...conditions));


    // Campañas activas
    const activeCampaignsResult = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(donationCampaigns)
      .where(
        and(
          sql`${donationCampaigns.startDate} <= CURDATE()`,
          sql`${donationCampaigns.endDate} >= CURDATE()`,
          churchIds? inArray(donationCampaigns.churchId, churchIds): inArray(donationCampaigns.churchId, [])
        )
      );

    // Metas completadas (subconsulta)
    const completedGoalsResult = await db.select({
      campaignId: donationCampaigns.id,
      goal: donationCampaigns.goal,
      totalRaised: sql`COALESCE(SUM(${donations.amount}), 0)`.as('totalRaised')
    })
      .from(donationCampaigns)
      .leftJoin(donations, eq(donationCampaigns.id, donations.campaignId))
      .where(and(...conditions))
      .groupBy(donationCampaigns.id, donationCampaigns.goal)
      .having(sql`SUM(${donations.amount}) >= ${donationCampaigns.goal}`);

    // Categoría top
    const topCategoryResult = await db.select({
      categoryName: donationCampaignCategories.name,
      totalAmount: sql`SUM(${donations.amount})`.as('totalAmount')
    })
      .from(donationCampaignCategories)
      .leftJoin(donationCampaigns, eq(donationCampaignCategories.id, donationCampaigns.categoryId))
      .leftJoin(donations, eq(donationCampaigns.id, donations.campaignId))
      .where(and(...conditions))
      .groupBy(donationCampaignCategories.id, donationCampaignCategories.name)
      .orderBy(sql`totalAmount DESC`)
      .limit(1);

    const stats = basicStats[0] || { totalDonations: 0, totalAmount: 0, averageDonation: 0 };
    const totalAmount = Number(stats.totalAmount);
    const averageDonation = Number(stats.averageDonation);

    return {
      totalDonations: Number(stats.totalDonations),
      totalAmount,
      averageDonation,
      activeCampaigns: Number(activeCampaignsResult[0]?.count || 0),
      completedGoals: completedGoalsResult.length,
      topCategory: topCategoryResult[0]?.categoryName || 'N/A',
      formattedTotalAmount: this.formatCurrency(totalAmount),
      formattedAverageDonation: this.formatCurrency(averageDonation)
    };
  }

  /**
   * Obtiene donaciones mensuales para gráfico de tendencia
   * @param year - Año a consultar (default: año actual)
   */
  async getMonthlyDonations(year?: number): Promise<Array<{
    month: number;
    monthName: string;
    total: number;
    count: number;
    formattedTotal: string;
  }>> {
    const { donations } = await import('@/drizzle/schema');
    const targetYear = year || new Date().getFullYear();

    const result = await db.select({
      month: sql`MONTH(${donations.date})`.as('month'),
      total: sql`COALESCE(SUM(${donations.amount}), 0)`.as('total'),
      count: sql`COUNT(${donations.id})`.as('count')
    })
      .from(donations)
      .where(sql`YEAR(${donations.date}) = ${targetYear}`)
      .groupBy(sql`MONTH(${donations.date})`)
      .orderBy(sql`MONTH(${donations.date})`);

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    // Crear array completo de 12 meses con valores 0 para meses sin datos
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const existingData = result.find(item => Number(item.month) === month);

      return {
        month,
        monthName: monthNames[index],
        total: existingData ? Number(existingData.total) : 0,
        count: existingData ? Number(existingData.count) : 0,
        formattedTotal: this.formatCurrency(existingData ? Number(existingData.total) : 0)
      };
    });

    return monthlyData;
  }

  /**
   * Obtiene detalles de una campaña específica con sus donaciones
   * @param campaignId - ID de la campaña
   * @param year - Año a consultar
   */
  async getCampaignDetails(campaignId: number, year?: number): Promise<{
    campaign: {
      id: number;
      name: string;
      description: string;
      goal: number;
      formattedGoal: string;
      categoryName: string;
      categoryColor: string;
      startDate: string;
      endDate: string;
    };
    summary: {
      totalRaised: number;
      formattedTotalRaised: string;
      goalProgress: number;
      donationCount: number;
      averageDonation: number;
      formattedAverageDonation: string;
    };
  }> {
    const { donations, donationCampaigns, donationCampaignCategories, members, paymentMethods } = await import('@/drizzle/schema');

    // Obtener información de la campaña
    const campaignInfo = await db.select({
      id: donationCampaigns.id,
      name: donationCampaigns.name,
      description: donationCampaigns.description,
      goal: donationCampaigns.goal,
      startDate: sql`DATE_FORMAT(${donationCampaigns.startDate}, '%Y-%m-%d')`.as('startDate'),
      endDate: sql`DATE_FORMAT(${donationCampaigns.endDate}, '%Y-%m-%d')`.as('endDate'),
      categoryName: donationCampaignCategories.name,
      categoryColor: donationCampaignCategories.color
    })
      .from(donationCampaigns)
      .innerJoin(donationCampaignCategories, eq(donationCampaigns.categoryId, donationCampaignCategories.id))
      .where(eq(donationCampaigns.id, campaignId))
      .limit(1);

    if (campaignInfo.length === 0) {
      throw new Error('Campaña no encontrada');
    }

    // Construir condiciones WHERE
    let whereConditions = [eq(donations.campaignId, campaignId)];
    if (year) {
      whereConditions.push(sql`YEAR(${donations.date}) = ${year}`);
    }

    // Obtener resumen de donaciones
    const summaryResult = await db.select({
      totalRaised: sql`COALESCE(SUM(${donations.amount}), 0)`.as('totalRaised'),
      donationCount: sql`COUNT(${donations.id})`.as('donationCount'),
      averageDonation: sql`COALESCE(AVG(${donations.amount}), 0)`.as('averageDonation')
    })
      .from(donations)
      .where(and(...whereConditions));

    const summary = summaryResult[0];
    const goal = Number(campaignInfo[0].goal);
    const totalRaised = Number(summary.totalRaised);
    const goalProgress = goal > 0 ? (totalRaised / goal) * 100 : 0;
    const averageDonation = Number(summary.averageDonation);

    return {
      campaign: {
        id: campaignInfo[0].id,
        name: campaignInfo[0].name,
        description: campaignInfo[0].description || '',
        goal,
        formattedGoal: this.formatCurrency(goal),
        categoryName: campaignInfo[0].categoryName,
        categoryColor: campaignInfo[0].categoryColor || '#10b981',
        //@ts-ignore
        startDate: campaignInfo[0].startDate,
        //@ts-ignore
        endDate: campaignInfo[0].endDate
      },
      summary: {
        totalRaised,
        formattedTotalRaised: this.formatCurrency(totalRaised),
        goalProgress: Math.round(goalProgress * 10) / 10,
        donationCount: Number(summary.donationCount),
        averageDonation,
        formattedAverageDonation: this.formatCurrency(averageDonation)
      }
    };
  }

  /**
   * Ajusta el brillo de un color hexadecimal
   * @param color - Color en formato hexadecimal (#ffffff)
   * @param amount - Cantidad a ajustar (-100 a 100)
   */
  private adjustColorBrightness(color: string, amount: number): string {
    const usePound = color[0] === '#';
    const col = usePound ? color.slice(1) : color;

    const num = parseInt(col, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00FF) + amount;
    let b = (num & 0x0000FF) + amount;

    r = r > 255 ? 255 : r < 0 ? 0 : r;
    g = g > 255 ? 255 : g < 0 ? 0 : g;
    b = b > 255 ? 255 : b < 0 ? 0 : b;

    return (usePound ? '#' : '') + (g | (b << 8) | (r << 16)).toString(16);
  }

  /**
   * Formatea números como moneda
   * @param amount - Cantidad a formatear
   */
  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
}

export const FinancialRepository = new FinancialRepositoryClass();