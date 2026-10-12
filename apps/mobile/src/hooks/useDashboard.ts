import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../services/api/dashboard.api';
import { tripRepository } from '../repositories/trip.repository';
import { expenseRepository } from '../repositories/expense.repository';

export function useDashboard(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['dashboard', filters],
    queryFn: async () => {
      try {
        const response = await dashboardApi.getDashboard(filters);
        return response.data;
      } catch {
        // Offline fallback: Aggregate data from local SQLite database
        const localTrips = await tripRepository.getLocalTrips().catch(() => []);
        const activeTripsList = localTrips.filter(
          t => t.status === 'active' || t.status === 'planning',
        );
        const completedTripsList = localTrips.filter(
          t => t.status === 'completed',
        );

        // Collect expenses from up to 5 recent trips
        const allRecentExpenses: any[] = [];
        for (const trip of localTrips.slice(0, 5)) {
          const tripExpenses = await expenseRepository
            .getTripExpenses(trip.id)
            .catch(() => []);
          allRecentExpenses.push(...tripExpenses);
        }

        allRecentExpenses.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );

        // Category breakdown
        const categoryTotals: Record<string, number> = {};
        let grandTotalSpent = 0;
        for (const exp of allRecentExpenses) {
          const cat = exp.category || 'other';
          const amt = exp.amountBase || exp.amountLocal || 0;
          categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
          grandTotalSpent += amt;
        }

        const categories = Object.entries(categoryTotals).map(
          ([cat, total]) => ({
            category: cat,
            totalAmount: total,
            percentage:
              grandTotalSpent > 0
                ? Math.round((total / grandTotalSpent) * 100)
                : 0,
          }),
        );

        const mapTripCard = (t: any) => ({
          tripId: t.id,
          _id: t.id,
          title: t.title,
          coverImage: t.coverImage,
          startDate: t.startDate,
          endDate: t.endDate,
          status: t.status,
          totalSpent: (t.totalSpentMinor || 0) / 100,
          totalBudget: (t.totalBudgetMinor || 0) / 100,
          baseCurrency: t.baseCurrency || 'INR',
          memberPreviews: [],
        });

        return {
          balances: {
            totalOwed: 0,
            totalLent: 0,
            netBalance: 0,
            baseCurrency: localTrips[0]?.baseCurrency || 'INR',
          },
          monthlyTrend: [],
          categories,
          activeTrips: activeTripsList.map(mapTripCard),
          recentlyCompleted: completedTripsList.map(mapTripCard),
          recentExpenses: allRecentExpenses.slice(0, 10),
          pendingActions: [],
          quickStats: {
            totalTrips: localTrips.length,
            activeTripsCount: activeTripsList.length,
            totalSpentBase: grandTotalSpent,
          },
        };
      }
    },
    staleTime: 30000,
  });
}
