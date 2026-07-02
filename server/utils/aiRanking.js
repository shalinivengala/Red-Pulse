import { haversineDistance } from './geoUtils.js';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const isBloodCompatible = (donorGroup, requiredGroup) => {
  const compatibility = {
    'O-': ['O-', 'O+', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+'],
  };
  return compatibility[donorGroup]?.includes(requiredGroup) ?? false;
};

export const rankDonors = (donors, requestLat, requestLon, requiredBloodGroup) => {
  return donors
    .map((donor) => {
      const user = donor.userId || donor;
      const distance = haversineDistance(
        requestLat,
        requestLon,
        user.latitude,
        user.longitude
      );

      const distanceScore = distance !== null ? Math.max(0, 100 - distance * 2) : 50;

      const availabilityScore =
        user.availability === 'available' ? 100 : user.availability === 'busy' ? 40 : 0;

      let donationGapScore = 100;
      if (donor.lastDonationDate) {
        const daysSince =
          (Date.now() - new Date(donor.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24);
        donationGapScore = daysSince >= 90 ? 100 : Math.max(0, (daysSince / 90) * 100);
      }

      const frequencyScore = Math.min(100, (donor.donationCount || 0) * 10 + 50);

      const bloodMatchScore =
        user.bloodGroup === requiredBloodGroup
          ? 100
          : isBloodCompatible(user.bloodGroup, requiredBloodGroup)
            ? 70
            : 0;

      // Enhanced Priority Score Formula:
      // 40% Distance + 25% Eligibility + 20% Availability + 15% Donation History
      const eligibilityScore = donor.eligible ? 100 : 0;
      const reputationScore = (donor.reputationScore || 50) + frequencyScore * 0.1;

      const score =
        distanceScore * 0.40 +
        eligibilityScore * 0.25 +
        availabilityScore * 0.20 +
        donationGapScore * 0.15;

      // Apply blood match multiplier
      const finalScore = bloodMatchScore === 0 ? 0 : score * (bloodMatchScore / 100);
      
      // Calculate reliability score (response history)
      const responseRate = donor.totalRequests > 0 
        ? (donor.acceptedRequests / donor.totalRequests) * 100 
        : 50;

      return {
        donor,
        user,
        distance,
        score: Math.round(finalScore * 100) / 100,
        responseRate: Math.round(responseRate),
        reputationScore: Math.round(reputationScore),
        breakdown: {
          distance: Math.round(distanceScore),
          eligibility: Math.round(eligibilityScore),
          availability: Math.round(availabilityScore),
          donationGap: Math.round(donationGapScore),
          bloodMatch: Math.round(bloodMatchScore),
          reputation: Math.round(reputationScore),
        },
      };
    })
    .filter((d) => d.score > 0 && d.user?.bloodGroup)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
};

export const predictBloodDemand = (requests, donations) => {
  const demand = {};
  BLOOD_GROUPS.forEach((bg) => {
    demand[bg] = { requests: 0, donations: 0, deficit: 0 };
  });

  requests.forEach((r) => {
    if (demand[r.bloodGroup]) demand[r.bloodGroup].requests += r.units || 1;
  });
  donations.forEach((d) => {
    if (demand[d.bloodGroup]) demand[d.bloodGroup].donations += d.units || 1;
  });

  BLOOD_GROUPS.forEach((bg) => {
    demand[bg].deficit = Math.max(0, demand[bg].requests - demand[bg].donations);
  });

  return demand;
};

export const calculateEmergencyPriority = (request) => {
  const urgencyWeights = { low: 1, medium: 2, high: 3, critical: 5 };
  let score = urgencyWeights[request.urgency] || 2;
  if (request.isSOS) score *= 1.5;
  const hoursUntil =
    (new Date(request.requiredDate) - Date.now()) / (1000 * 60 * 60);
  if (hoursUntil <= 6) score *= 2;
  else if (hoursUntil <= 24) score *= 1.5;
  return Math.round(score * 100) / 100;
};
