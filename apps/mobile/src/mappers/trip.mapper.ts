import { ITrip } from '../types/trip.types';
import { TripCardUI } from './trip.presentation';
import { formatCompactCurrency } from '../formatters/currency';
import { formatTripDateRange, calculateTripDuration } from '../formatters/date';
import { calculateProgress } from '../formatters/percentage';
import {
  getTripCoverImage,
  GUARANTEED_FALLBACK_COVER,
} from '../utils/tripImage';

export function mapTripToCardUI(trip: ITrip): TripCardUI {
  // Basic fields
  const id = trip._id || '';
  const title = trip.title || 'Untitled Trip';
  const coverImage = getTripCoverImage(trip) || GUARANTEED_FALLBACK_COVER;
  const status = trip.status || 'planning';

  // Status Logic
  let statusLabel = 'Planning';
  let statusColorKey = 'textTertiary';
  if (status === 'active') {
    statusLabel = 'Active Now';
    statusColorKey = 'success';
  } else if (status === 'completed') {
    statusLabel = 'Completed';
    statusColorKey = 'textSecondary';
  } else if (status === 'archived') {
    statusLabel = 'Archived';
    statusColorKey = 'textTertiary';
  }

  // Time & Location
  const dateRange = formatTripDateRange(trip.startDate, trip.endDate);
  const duration = calculateTripDuration(trip.startDate, trip.endDate);
  const stopCountLabel = trip.stopCount
    ? `${trip.stopCount} Stop${trip.stopCount > 1 ? 's' : ''}`
    : 'No Stops';

  // Members
  const members = trip.members || [];
  const memberCount = members.length;
  const memberAvatars = members
    .map(m => m.photoURL || m.avatarUrl || '')
    .filter(url => url !== '');

  // Financials
  const currency = trip.baseCurrency || (trip as any).currency || 'INR';
  const budget = trip.totalBudget || 0;
  const spent = trip.totalSpentBase || 0;
  const isOverBudget = budget > 0 && spent > budget;

  const budgetDisplay =
    budget > 0 ? formatCompactCurrency(budget, currency) : 'No Budget';
  const spentDisplay = formatCompactCurrency(spent, currency);
  const progressValue = calculateProgress(spent, budget);

  return {
    id,
    title,
    coverImage,
    status,
    statusLabel,
    statusColorKey,
    dateRange,
    duration,
    stopCountLabel,
    memberAvatars,
    memberCount,
    budgetDisplay,
    spentDisplay,
    progressValue,
    isOverBudget,
  };
}
