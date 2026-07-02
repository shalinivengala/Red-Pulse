import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodBank from '../models/BloodBank.js';
import BloodRequest from '../models/BloodRequest.js';

export const autoSeed = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has data. Skipping auto-seed.');
      return;
    }

    console.log('Database is empty. Running auto-seed with demo accounts...');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@bloodfinder.com',
      password: 'admin123',
      role: 'admin',
      phone: '9999999999',
      city: 'Kanuru',
      verified: true,
      emailVerified: true,
    });

    const donorUser = await User.create({
      name: 'Raj Kumar',
      email: 'donor@bloodfinder.com',
      password: 'donor123',
      role: 'donor',
      phone: '9876543210',
      city: 'vijayawada',
      bloodGroup: 'O+',
      latitude: 17.385,
      longitude: 78.4867,
      availability: 'available',
      verified: true,
      emailVerified: true,
    });

    await Donor.create({
      userId: donorUser._id,
      age: 28,
      gender: 'male',
      lastDonationDate: new Date('2025-01-15'),
      donationCount: 5,
      eligible: true,
    });

    const patient = await User.create({
      name: 'Priya Sharma',
      email: 'patient@bloodfinder.com',
      password: 'patient123',
      role: 'patient',
      phone: '9123456789',
      city: 'Kanuru',
      latitude: 17.39,
      longitude: 78.49,
      emailVerified: true,
    });

    const hospital = await User.create({
      name: 'Apollo Hospital',
      email: 'hospital@bloodfinder.com',
      password: 'hospital123',
      role: 'hospital',
      phone: '8000000001',
      city: 'Hyderabad',
      hospitalName: 'Apollo Hospital',
      latitude: 17.392,
      longitude: 78.485,
      verified: true,
      emailVerified: true,
    });

    const bloodBankUser = await User.create({
      name: 'City Blood Bank',
      email: 'bloodbank@bloodfinder.com',
      password: 'bank123',
      role: 'bloodbank',
      phone: '8000000002',
      city: 'Hyderabad',
      organizationName: 'City Blood Bank',
      verified: true,
      emailVerified: true,
    });

    await BloodBank.create({
      userId: bloodBankUser._id,
      name: 'City Blood Bank',
      location: 'Hyderabad',
      latitude: 17.388,
      longitude: 78.482,
      phone: '8000000002',
      inventory: [
        { bloodGroup: 'O+', unitsAvailable: 10 },
        { bloodGroup: 'A+', unitsAvailable: 5 },
        { bloodGroup: 'B+', unitsAvailable: 8 },
        { bloodGroup: 'AB+', unitsAvailable: 3 },
        { bloodGroup: 'O-', unitsAvailable: 4 },
        { bloodGroup: 'A-', unitsAvailable: 2 },
        { bloodGroup: 'B-', unitsAvailable: 2 },
        { bloodGroup: 'AB-', unitsAvailable: 1 },
      ],
    });

    await BloodRequest.create({
      requesterId: patient._id,
      bloodGroup: 'O+',
      units: 2,
      hospital: 'Apollo Hospital',
      location: 'Hyderabad, Banjara Hills',
      latitude: 17.392,
      longitude: 78.485,
      urgency: 'high',
      requiredDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'pending',
      contactPhone: '9123456789',
    });

    console.log('Auto-seed completed successfully!');
  } catch (error) {
    console.error('Error during auto-seed:', error.message);
  }
};
