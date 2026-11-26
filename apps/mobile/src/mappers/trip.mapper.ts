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
  if (!trip || typeof trip !== 'object') {
    return {
      id: '',
      title: 'Untitled Trip',
      coverImage: GUARANTEED_FALLBACK_COVER,
      status: 'planning',
      statusLabel: 'Planning',
      statusColorKey: 'textTertiary',
      dateRange: 'Dates TBD',
      duration: '',
      stopCountLabel: 'No Stops',
      memberAvatars: [],
      memberCount: 0,
      budgetDisplay: 'No Budget',
      spentDisplay: formatCompactCurrency(0, 'INR'),
      progressValue: 0,
      isOverBudget: false,
    };
  }

  // Basic fields
  const rawId =
    trip._id ??
    (trip as { id?: string; tripId?: string }).id ??
    (trip as { tripId?: string }).tripId ??
    '';
  const id = rawId ? String(rawId) : '';
  const title =
    typeof trip.title === 'string' && trip.title.trim().length > 0
      ? trip.title.trim()
      : 'Untitled Trip';

  let coverImage = GUARANTEED_FALLBACK_COVER;
  try {
    coverImage = getTripCoverImage(trip) || GUARANTEED_FALLBACK_COVER;
  } catch {
    coverImage = GUARANTEED_FALLBACK_COVER;
  }

  type TripStatus = TripCardUI['status'];
  const rawStatus =
    typeof trip.status === 'string' ? trip.status.trim().toLowerCase() : '';
  const status: TripStatus =
    rawStatus === 'active' ||
    rawStatus === 'planning' ||
    rawStatus === 'completed' ||
    rawStatus === 'archived'
      ? rawStatus
      : 'planning';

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
  let dateRange = 'Dates TBD';
  let duration = '';
  try {
    dateRange =
      formatTripDateRange(trip.startDate, trip.endDate) || 'Dates TBD';
    duration = calculateTripDuration(trip.startDate, trip.endDate) || '';
  } catch {
    dateRange = 'Dates TBD';
    duration = '';
  }

  const rawStopCount =
    typeof trip.stopCount === 'number' && Number.isFinite(trip.stopCount)
      ? trip.stopCount
      : Array.isArray((trip as { stops?: unknown[] }).stops)
        ? (trip as { stops?: unknown[] }).stops!.length
        : 0;
  const stopCountLabel =
    rawStopCount > 0
      ? `${rawStopCount} Stop${rawStopCount > 1 ? 's' : ''}`
      : 'No Stops';

  // Members
  const members = Array.isArray(trip.members) ? trip.members : [];
  const memberCount = members.length;
  const memberAvatars = members
    .map(m =>
      m && typeof m === 'object' ? m.photoURL || m.avatarUrl || '' : '',
    )
    .filter((url): url is string => typeof url === 'string' && url !== '');

  // Financials
  const currency =
    trip.baseCurrency || (trip as { currency?: string }).currency || 'INR';
  const rawBudget = Number(trip.totalBudget);
  const rawSpent = Number(trip.totalSpentBase);
  const budget = Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : 0;
  const spent = Number.isFinite(rawSpent) && rawSpent >= 0 ? rawSpent : 0;
  const isOverBudget = budget > 0 && spent > budget;

  let budgetDisplay = 'No Budget';
  let spentDisplay = '0';
  let progressValue = 0;
  try {
    budgetDisplay =
      budget > 0 ? formatCompactCurrency(budget, currency) : 'No Budget';
    spentDisplay = formatCompactCurrency(spent, currency);
    const rawProgress = calculateProgress(spent, budget);
    progressValue = Number.isFinite(rawProgress) ? rawProgress : 0;
  } catch {
    budgetDisplay = budget > 0 ? `${budget}` : 'No Budget';
    spentDisplay = `${spent}`;
    progressValue = 0;
  }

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
