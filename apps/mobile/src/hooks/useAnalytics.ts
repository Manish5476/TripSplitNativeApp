import { useQuery } from '@tanstack/react-query';
import apiClient from '../services/api/client';
import { tripRepository } from '../repositories/trip.repository';
import { expenseRepository } from '../repositories/expense.repository';

export function useQuickStats() {
  return useQuery({
    queryKey: ['analytics', 'quick-stats'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/analytics/quick-stats');
        return response.data;
      } catch {
        const localTrips = await tripRepository.getLocalTrips().catch(() => []);
        let totalSpent = 0;
        let expenseCount = 0;
        for (const trip of localTrips) {
          const exps = await expenseRepository
            .getTripExpenses(trip.id)
            .catch(() => []);
          totalSpent += exps.reduce(
            (s: number, e: any) => s + (e.amountBase || 0),
            0,
          );
          expenseCount += exps.length;
        }
        return {
          totalTrips: localTrips.length,
          activeTrips: localTrips.filter(
            t => t.status === 'active' || t.status === 'planning',
          ).length,
          totalSpent,
          totalExpenses: expenseCount,
        };
      }
    },
    staleTime: 30000,
  });
}

export function useUserAnalytics(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['analytics', 'user', filters],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/analytics/user', {
          params: filters,
        });
        return response.data;
      } catch {
        const localTrips = await tripRepository.getLocalTrips().catch(() => []);
        const allExpenses: any[] = [];
        for (const trip of localTrips) {
          const exps = await expenseRepository
            .getTripExpenses(trip.id)
            .catch(() => []);
          allExpenses.push(...exps);
        }

        let totalSpent = 0;
        const categoryMap: Record<string, number> = {};
        for (const exp of allExpenses) {
          const amount = exp.amountBase || exp.amountLocal || 0;
          totalSpent += amount;
          const cat = exp.category || 'other';
          categoryMap[cat] = (categoryMap[cat] || 0) + amount;
        }

        const categories = Object.entries(categoryMap).map(
          ([category, totalAmount]) => ({
            category,
            totalAmount,
            percentage:
              totalSpent > 0 ? Math.round((totalAmount / totalSpent) * 100) : 0,
          }),
        );

        return {
          summary: {
            totalSpent,
            totalExpenses: allExpenses.length,
            averagePerDay: Math.round(totalSpent / 30),
          },
          categories,
          monthlySpending: [],
          dailySpending: [],
          tripBreakdown: localTrips.map(t => ({
            tripId: t.id,
            title: t.title,
            totalSpent: (t.totalSpentMinor || 0) / 100,
          })),
        };
      }
    },
    staleTime: 60000,
  });
}

export function useTripAnalytics(
  tripId: string,
  filters?: Record<string, any>,
) {
  return useQuery({
    queryKey: ['analytics', 'trip', tripId, filters],
    queryFn: async () => {
      try {
        const response = await apiClient.get(`/analytics/trip/${tripId}`, {
          params: filters,
        });
        return response.data;
      } catch {
        const localTrip = await tripRepository.getLocalTripById(tripId);
        const exps = await expenseRepository.getTripExpenses(tripId);
        let totalSpent = 0;
        const catMap: Record<string, number> = {};
        for (const exp of exps) {
          const amt = exp.amountBase || exp.amountLocal || 0;
          totalSpent += amt;
          const c = exp.category || 'other';
          catMap[c] = (catMap[c] || 0) + amt;
        }
        const categoryBreakdown = Object.entries(catMap).map(
          ([category, amount]) => ({
            category,
            amount,
            percentage:
              totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
          }),
        );
        return {
          tripId,
          totalSpent,
          budget: (localTrip?.totalBudgetMinor || 0) / 100,
          categoryBreakdown,
          expenseCount: exps.length,
        };
      }
    },
    enabled: !!tripId,
    staleTime: 30000,
  });
}

export function useYearlySummary(year: number) {
  return useQuery({
    queryKey: ['analytics', 'yearly', year],
    queryFn: async () => {
      try {
        const response = await apiClient.get(`/analytics/yearly/${year}`);
        return response.data;
      } catch {
        const localTrips = await tripRepository.getLocalTrips().catch(() => []);
        const currentYearTrips = localTrips.filter(t => {
          const d = t.startDate ? new Date(t.startDate).getFullYear() : null;
          return d === year;
        });
        const totalSpent = currentYearTrips.reduce(
          (s, t) => s + (t.totalSpentMinor || 0) / 100,
          0,
        );
        return {
          year,
          totalSpent,
          totalTrips: currentYearTrips.length,
          monthlyBreakdown: [],
          categories: [],
        };
      }
    },
    staleTime: 300000,
  });
}
