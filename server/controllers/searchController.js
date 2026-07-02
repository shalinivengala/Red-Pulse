import User from '../models/User.js';
import Donor from '../models/Donor.js';
import { haversineDistance } from '../utils/geoUtils.js';

export const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, city, latitude, longitude, maxDistance, availability, sortBy = 'distance' } = req.query;

    const query = { role: 'donor', isActive: true };
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query.city = new RegExp(city, 'i');
    if (availability) query.availability = availability;

    let users = await User.find(query).select('name email phone city bloodGroup availability latitude longitude verified lastDonationDate');
    const donorProfiles = await Donor.find({ userId: { $in: users.map((u) => u._id) } });
    const donorMap = new Map(donorProfiles.map((d) => [d.userId.toString(), d]));

    let results = users
      .filter((u) => donorMap.has(u._id.toString()))
      .map((u) => {
        const donor = donorMap.get(u._id.toString());
        donor.checkEligibility();
        const distance =
          latitude && longitude
            ? haversineDistance(parseFloat(latitude), parseFloat(longitude), u.latitude, u.longitude)
            : null;

        return {
          _id: u._id,
          name: u.name,
          bloodGroup: u.bloodGroup,
          phone: u.phone,
          city: u.city,
          availability: u.availability,
          verified: u.verified,
          distance,
          lastDonationDate: donor.lastDonationDate,
          eligible: donor.eligible,
          donationCount: donor.donationCount,
        };
      });

    if (maxDistance && latitude && longitude) {
      results = results.filter((d) => d.distance !== null && d.distance <= parseFloat(maxDistance));
    }

    if (sortBy === 'distance' && latitude) {
      results.sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));
    } else if (sortBy === 'eligible') {
      results.sort((a, b) => {
        if (a.eligible !== b.eligible) return b.eligible - a.eligible;
        const aDays = a.lastDonationDate ? (Date.now() - new Date(a.lastDonationDate)) / 86400000 : 999;
        const bDays = b.lastDonationDate ? (Date.now() - new Date(b.lastDonationDate)) / 86400000 : 999;
        return bDays - aDays;
      });
    }

    res.json({ success: true, count: results.length, donors: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
