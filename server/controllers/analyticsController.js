import { getRegionalAnalytics, getLocationBasedStats } from '../services/analyticsService.js';
import { logActivity } from '../services/activityService.js';

export const getRegionalAnalyticsData = async (req, res) => {
  try {
    const { city, startDate, endDate } = req.query;
    const result = await getRegionalAnalytics(city, startDate, endDate);

    if (!result.success) {
      return res.status(500).json(result);
    }

    await logActivity(req.user._id, 'VIEW_REGIONAL_ANALYTICS', `Viewed analytics for ${city || 'all regions'}`, req.ip);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLocationStats = async (req, res) => {
  try {
    const result = await getLocationBasedStats();

    if (!result.success) {
      return res.status(500).json(result);
    }

    await logActivity(req.user._id, 'VIEW_LOCATION_STATS', 'Viewed location-based statistics', req.ip);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBloodDemandSupplyAnalysis = async (req, res) => {
  try {
    const { bloodGroup, month } = req.query;

    let match = {};
    if (bloodGroup) {
      match.bloodGroup = bloodGroup;
    }

    // Demand analysis
    const demand = await require('../models/BloodRequest.js').default.aggregate([
      { $match: { ...match, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$bloodGroup',
          totalUnitsNeeded: { $sum: '$units' },
          requestCount: { $sum: 1 },
          avgWaitTime: { $avg: '$waitTime' },
        },
      },
    ]);

    // Supply analysis
    const supply = await require('../models/Donation.js').default.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$bloodGroup',
          totalUnitsDonated: { $sum: '$units' },
          donationCount: { $sum: 1 },
        },
      },
    ]);

    const analysis = {
      demand,
      supply,
      analysis: demand.map((d) => {
        const s = supply.find((sup) => sup._id === d._id) || { totalUnitsDonated: 0, donationCount: 0 };
        return {
          bloodGroup: d._id,
          demand: d.totalUnitsNeeded,
          supply: s.totalUnitsDonated,
          demandRequests: d.requestCount,
          supplyDonations: s.donationCount,
          surplus: s.totalUnitsDonated - d.totalUnitsNeeded,
          fulfillmentPercentage: d.totalUnitsNeeded > 0 ? ((s.totalUnitsDonated / d.totalUnitsNeeded) * 100).toFixed(2) : 100,
        };
      }),
    };

    await logActivity(req.user._id, 'DEMAND_SUPPLY_ANALYSIS', `Analyzed ${bloodGroup || 'all blood groups'}`, req.ip);
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
