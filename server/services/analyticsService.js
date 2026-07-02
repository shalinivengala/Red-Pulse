import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import Donor from '../models/Donor.js';

export const getRegionalAnalytics = async (city = null, startDate = null, endDate = null) => {
  try {
    const filter = {};
    if (city) filter['$or'] = [{ city }, { 'hospital.city': city }];
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Get regional donor statistics
    const donors = await User.aggregate([
      { $match: { role: 'donor', ...(city && { city }) } },
      {
        $group: {
          _id: '$city',
          totalDonors: { $sum: 1 },
          availableDonors: {
            $sum: { $cond: [{ $eq: ['$availability', 'available'] }, 1, 0] },
          },
        },
      },
      { $sort: { totalDonors: -1 } },
    ]);

    // Get blood group distribution by region
    const bloodGroupDistribution = await Donor.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      ...(city ? [{ $match: { 'user.city': city } }] : []),
      {
        $group: {
          _id: {
            city: '$user.city',
            bloodGroup: '$user.bloodGroup',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.city': 1, count: -1 } },
    ]);

    // Get emergency requests by region
    const emergencyRequests = await BloodRequest.aggregate([
      {
        $match: {
          urgency: { $in: ['high', 'critical'] },
          ...(city && { hospital: { $regex: city, $options: 'i' } }),
          ...filter,
        },
      },
      {
        $group: {
          _id: '$bloodGroup',
          count: { $sum: 1 },
          avgWaitTime: { $avg: '$waitTime' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get donation frequency by region
    const donationsByRegion = await Donation.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donor',
        },
      },
      { $unwind: '$donor' },
      ...(city ? [{ $match: { 'donor.city': city } }] : []),
      ...( startDate || endDate ? [{ $match: { createdAt: filter.createdAt } }] : []),
      {
        $group: {
          _id: {
            region: '$donor.city',
            bloodGroup: '$bloodGroup',
          },
          totalDonations: { $sum: 1 },
          totalUnits: { $sum: '$units' },
        },
      },
      { $sort: { totalDonations: -1 } },
    ]);

    // Get monthly donation trends by region
    const monthlyTrends = await Donation.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donor',
        },
      },
      { $unwind: '$donor' },
      ...(city ? [{ $match: { 'donor.city': city } }] : []),
      {
        $group: {
          _id: {
            region: '$donor.city',
            month: {
              $dateToString: { format: '%Y-%m', date: '$date' },
            },
          },
          donations: { $sum: 1 },
          units: { $sum: '$units' },
        },
      },
      { $sort: { '_id.region': 1, '_id.month': 1 } },
    ]);

    // Get hospitals and blood banks by region
    const facilities = await User.aggregate([
      {
        $match: {
          role: { $in: ['hospital', 'bloodbank'] },
          ...(city && { city }),
        },
      },
      {
        $group: {
          _id: {
            city: '$city',
            type: '$role',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.city': 1 } },
    ]);

    return {
      success: true,
      data: {
        regionalDonors: donors,
        bloodGroupDistribution,
        emergencyRequests,
        donationsByRegion,
        monthlyTrends,
        facilities,
      },
    };
  } catch (error) {
    console.error('[Analytics Error]', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

export const getLocationBasedStats = async () => {
  try {
    // Get demand by location
    const demandByLocation = await BloodRequest.aggregate([
      {
        $group: {
          _id: {
            bloodGroup: '$bloodGroup',
            location: '$hospital',
          },
          demand: { $sum: '$units' },
          requestCount: { $sum: 1 },
        },
      },
      { $sort: { demand: -1 } },
      { $limit: 20 },
    ]);

    // Get supply by location
    const supplyByLocation = await Donation.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donor',
        },
      },
      { $unwind: '$donor' },
      {
        $group: {
          _id: {
            bloodGroup: '$bloodGroup',
            location: '$donor.city',
          },
          supply: { $sum: '$units' },
          donors: { $sum: 1 },
        },
      },
      { $sort: { supply: -1 } },
    ]);

    // Get fulfillment rate by location
    const totalRequests = await BloodRequest.countDocuments();
    const completedRequests = await BloodRequest.countDocuments({ status: 'completed' });
    const fulfillmentRate = totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

    return {
      success: true,
      data: {
        demandByLocation,
        supplyByLocation,
        fulfillmentRate: fulfillmentRate.toFixed(2),
        totalRequests,
        completedRequests,
      },
    };
  } catch (error) {
    console.error('[Location Analytics Error]', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};
