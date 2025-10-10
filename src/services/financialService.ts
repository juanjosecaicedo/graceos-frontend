import {FinancialRepository} from "@/repositories/FinancialRepositoryClass";

class FinancialServiceClass {

  public async getStatistics(churchId: number | null = null, churchIds: number[] = [], year?: number) {
    const [
      incomeVsExpenses,
      donationTypes,
      yearlyTotals,
      donationStats,
      topCampaigns
    ] = await Promise.all([
      FinancialRepository.getChartData(year),
      FinancialRepository.getDonationPieChartData(year),
      FinancialRepository.getYearlyTotals(year),
      FinancialRepository.getDonationGeneralStats(year),
      FinancialRepository.getTopCampaignsByRaised(5, year)
    ]);
    return {
      incomeVsExpenses,
      donationTypes,
      yearlyTotals,
      donationStats,
      topCampaigns,
      year: year || new Date().getFullYear()
    }
  }
}

export const FinancialService = new FinancialServiceClass();