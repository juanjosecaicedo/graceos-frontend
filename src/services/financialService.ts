import {FinancialRepository} from "@/repositories/FinancialRepositoryClass";

class FinancialServiceClass {

  public async getStatistics(churchIds: number[] | undefined, year?: number) {
    const [
      incomeVsExpenses,
      donationTypes,
      yearlyTotals,
      donationStats,
      topCampaigns
    ] = await Promise.all([
      FinancialRepository.getChartData(churchIds, year),
      FinancialRepository.getDonationPieChartData(churchIds,year),
      FinancialRepository.getYearlyTotals(churchIds,year),
      FinancialRepository.getDonationGeneralStats(churchIds,year),
      FinancialRepository.getTopCampaignsByRaised(churchIds,5, year)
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