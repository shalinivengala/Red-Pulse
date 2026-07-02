import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import { rankDonors } from '../utils/aiRanking.js';

export const recommendDonors = async (req, res) => {
  try {
    const { bloodGroup, latitude, longitude, requestId } = req.query;

    let lat = parseFloat(latitude);
    let lon = parseFloat(longitude);
    let requiredGroup = bloodGroup;

    if (requestId) {
      const request = await BloodRequest.findById(requestId);
      if (request) {
        requiredGroup = request.bloodGroup;
        lat = request.latitude || lat;
        lon = request.longitude || lon;
      }
    }

    const users = await User.find({
      role: 'donor',
      isActive: true,
      availability: { $in: ['available', 'busy'] },
    });

    const donors = await Donor.find({
      userId: { $in: users.map((u) => u._id) },
      eligible: true,
    }).populate('userId', 'name phone bloodGroup city latitude longitude availability verified email');

    const ranked = rankDonors(donors, lat, lon, requiredGroup);

    res.json({
      success: true,
      count: ranked.length,
      recommendations: ranked.map((r, i) => ({
        rank: i + 1,
        donorId: r.user._id,
        name: r.user.name,
        email: r.user.email,
        phone: r.user.phone,
        bloodGroup: r.user.bloodGroup,
        city: r.user.city,
        availability: r.user.availability,
        distance: r.distance,
        score: r.score,
        responseRate: r.responseRate,
        reputationScore: r.reputationScore,
        breakdown: r.breakdown,
        verified: r.user.verified,
        donor: {
          _id: r.donor._id,
          age: r.donor.age,
          gender: r.donor.gender,
          lastDonationDate: r.donor.lastDonationDate,
          donationCount: r.donor.donationCount,
          eligible: r.donor.eligible,
          isEligible: r.donor.eligible,
        },
        user: {
          _id: r.user._id,
          name: r.user.name,
          email: r.user.email,
          phone: r.user.phone,
          bloodGroup: r.user.bloodGroup,
          city: r.user.city,
          availability: r.user.availability,
          verified: r.user.verified,
        },
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const predictDemand = async (req, res) => {
  try {
    const requests = await BloodRequest.find({ status: { $ne: 'cancelled' } });
    const donations = await Donation.find();
    const { predictBloodDemand } = await import('../utils/aiRanking.js');
    const demand = predictBloodDemand(requests, donations);
    res.json({ success: true, demand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
