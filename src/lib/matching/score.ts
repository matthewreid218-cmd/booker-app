import { ProviderProfile, MatchScoreBreakdown } from '@/types';

// This is a transparent, rule-based weighted score. It is not a trained
// machine-learning model and should never be described as "AI matching"
// in the interface. Every weight below is visible to admins in the
// dashboard scoring explanation (see /dashboard/admin).

const WEIGHTS = {
  verification: 25,
  rating: 20,
  completionRate: 15,
  onTimeRate: 15,
  responseTime: 10,
  cancellationRate: 10,
  availability: 5,
};

export function scoreProvider(provider: ProviderProfile, requiredServiceId: string): MatchScoreBreakdown {
  const offersService = provider.servicesOffered.includes(requiredServiceId);
  const isVerified = provider.verification.identity === 'verified' && provider.verification.backgroundCheck === 'passed';

  const factors = [
    {
      label: 'Verification complete',
      weight: WEIGHTS.verification,
      value: isVerified ? 1 : 0,
      contribution: isVerified ? WEIGHTS.verification : 0,
    },
    {
      label: 'Customer rating',
      weight: WEIGHTS.rating,
      value: provider.rating / 5,
      contribution: (provider.rating / 5) * WEIGHTS.rating,
    },
    {
      label: 'Completion rate',
      weight: WEIGHTS.completionRate,
      value: provider.completionRate,
      contribution: provider.completionRate * WEIGHTS.completionRate,
    },
    {
      label: 'On time arrival rate',
      weight: WEIGHTS.onTimeRate,
      value: provider.onTimeRate,
      contribution: provider.onTimeRate * WEIGHTS.onTimeRate,
    },
    {
      label: 'Response speed',
      weight: WEIGHTS.responseTime,
      value: Math.max(0, 1 - provider.responseTimeMinutes / 30),
      contribution: Math.max(0, 1 - provider.responseTimeMinutes / 30) * WEIGHTS.responseTime,
    },
    {
      label: 'Low cancellation rate',
      weight: WEIGHTS.cancellationRate,
      value: 1 - provider.cancellationRate,
      contribution: (1 - provider.cancellationRate) * WEIGHTS.cancellationRate,
    },
    {
      label: 'Current availability',
      weight: WEIGHTS.availability,
      value: provider.activeJobs <= 2 ? 1 : 0.3,
      contribution: (provider.activeJobs <= 2 ? 1 : 0.3) * WEIGHTS.availability,
    },
  ];

  const rawScore = factors.reduce((sum, f) => sum + f.contribution, 0);
  const score = offersService ? Math.round(rawScore) : 0;

  return {
    providerId: provider.id,
    providerName: provider.displayName,
    score,
    factors,
  };
}

export function rankProviders(providers: ProviderProfile[], requiredServiceId: string, parish?: string): MatchScoreBreakdown[] {
  return providers
    .filter((p) => (parish ? p.parish === parish : true))
    .map((p) => scoreProvider(p, requiredServiceId))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
}
