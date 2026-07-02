import dotenv from 'dotenv';
import connectDB from './db.js';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodBank from '../models/BloodBank.js';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';

dotenv.config({ path: '.env' });
await connectDB();

console.log('🧹 Clearing existing data...');
await User.deleteMany({});
await Donor.deleteMany({});
await BloodBank.deleteMany({});
await BloodRequest.deleteMany({});
await Donation.deleteMany({});

// Indian Cities with coordinates
const cities = [
  { name: 'Vijayawada', lat: 17.385, lon: 78.4867 },
  { name: 'Hyderabad', lat: 17.3850, lon: 78.4867 },
  { name: 'Bangalore', lat: 12.9716, lon: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  { name: 'Delhi', lat: 28.7041, lon: 77.1025 },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
  { name: 'Pune', lat: 18.5204, lon: 73.8567 },
  { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
  { name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
];

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const firstNames = [
  'Raj', 'Priya', 'Amit', 'Neha', 'Vikram', 'Anjali', 'Arun', 'Sneha', 'Rohit', 'Divya',
  'Sanjay', 'Pooja', 'Arjun', 'Isha', 'Nikhil', 'Shruti', 'Varun', 'Swati', 'Akshay', 'Megha',
];

const lastNames = [
  'Kumar', 'Singh', 'Sharma', 'Patel', 'Reddy', 'Gupta', 'Verma', 'Rao', 'Nair', 'Iyer',
];

// Generate random user data
const generateUser = (index) => {
  const city = cities[Math.floor(Math.random() * cities.length)];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const bloodGroup = bloodGroups[Math.floor(Math.random() * bloodGroups.length)];

  return {
    name: `${firstName} ${lastName}`,
    email: `donor${index}@bloodfinder.com`,
    password: 'password123',
    role: 'donor',
    phone: `98${String(Math.random()).slice(2, 11)}`,
    city: city.name,
    bloodGroup,
    latitude: city.lat + (Math.random() - 0.5) * 0.5,
    longitude: city.lon + (Math.random() - 0.5) * 0.5,
    availability: ['available', 'busy', 'unavailable'][Math.floor(Math.random() * 3)],
    verified: Math.random() > 0.1, // 90% verified
    emailVerified: true,
  };
};

// Generate random donor data
const generateDonor = (userId) => {
  const lastDonationDate = new Date();
  lastDonationDate.setDate(lastDonationDate.getDate() - Math.floor(Math.random() * 180));

  // Determine eligibility questions realistically
  const surgeryLast6Months = Math.random() < 0.05; // 5% chance
  const infectiousDiseases = Math.random() < 0.02; // 2% chance
  const onMedication = Math.random() < 0.1; // 10% chance
  const recentTransfusion = Math.random() < 0.03; // 3% chance
  const weight = Math.floor(Math.random() * 50) + 45; // 45kg to 95kg
  const hemoglobinLevel = Math.round((Math.random() * 6 + 10) * 10) / 10; // 10 to 16 g/dl
  const age = Math.floor(Math.random() * 42) + 18; // 18 to 60 years old

  // Calculate actual eligibility based on schema checkEligibility logic
  let eligible = true;
  if (age < 18 || age > 60 || weight < 50 || hemoglobinLevel < 12.5 ||
      surgeryLast6Months || infectiousDiseases || onMedication || recentTransfusion) {
    eligible = false;
  }
  if (lastDonationDate) {
    const daysSince = (Date.now() - lastDonationDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 90) {
      eligible = false;
    }
  }

  return {
    userId,
    age,
    gender: Math.random() > 0.5 ? 'male' : 'female',
    lastDonationDate,
    donationCount: Math.floor(Math.random() * 15),
    eligible,
    surgeryLast6Months,
    infectiousDiseases,
    onMedication,
    recentTransfusion,
    weight,
    hemoglobinLevel,
    reputationScore: Math.floor(Math.random() * 50) + 50,
    totalRequests: Math.floor(Math.random() * 20),
    acceptedRequests: Math.floor(Math.random() * 15),
    healthStatus: eligible ? 'healthy' : 'unfit',
  };
};

console.log('👤 Creating admin user...');
const admin = await User.create({
  name: 'Admin User',
  email: 'admin@bloodfinder.com',
  password: 'admin123',
  role: 'admin',
  phone: '9999999999',
  city: 'Hyderabad',
  verified: true,
  emailVerified: true,
});

console.log('🩸 Generating 5000 donors...');
const donorUsers = [];
const donors = [];

// Batch create to optimize performance
const batchSize = 100;
for (let i = 0; i < 5000; i++) {
  const userData = generateUser(i + 1);
  donorUsers.push(userData);

  if ((i + 1) % batchSize === 0) {
    const createdUsers = await User.insertMany(donorUsers);
    const donorData = createdUsers.map((user) => generateDonor(user._id));
    await Donor.insertMany(donorData);
    donorUsers.length = 0;
    console.log(`✅ Created ${i + 1} donors...`);
  }
}

// Create remaining donors
if (donorUsers.length > 0) {
  const createdUsers = await User.insertMany(donorUsers);
  const donorData = createdUsers.map((user) => generateDonor(user._id));
  await Donor.insertMany(donorData);
  console.log(`✅ Created remaining donors...`);
}

console.log('🏥 Creating 100 blood banks...');
const bbUsersData = [];
for (let i = 0; i < 100; i++) {
  const city = cities[Math.floor(Math.random() * cities.length)];
  bbUsersData.push({
    name: `Blood Bank ${i + 1}`,
    email: `bloodbank${i + 1}@bloodfinder.com`,
    password: 'password123',
    role: 'bloodbank',
    phone: `98${String(Math.random()).slice(2, 11)}`,
    city: city.name,
    latitude: city.lat + (Math.random() - 0.5) * 0.3,
    longitude: city.lon + (Math.random() - 0.5) * 0.3,
    organizationName: `Blood Bank ${i + 1}`,
    verified: true,
    emailVerified: true,
  });
}
const createdBBUsers = await User.insertMany(bbUsersData);

const bloodBanks = createdBBUsers.map((u) => {
  const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  return {
    userId: u._id,
    name: u.name,
    location: u.city,
    latitude: u.latitude,
    longitude: u.longitude,
    phone: u.phone,
    inventory: groups.map((g) => ({
      bloodGroup: g,
      unitsAvailable: Math.floor(Math.random() * 50) + 10,
    })),
  };
});
await BloodBank.insertMany(bloodBanks);

console.log('👤 Creating 60 patients...');
const patientUsersData = [];
for (let i = 0; i < 60; i++) {
  const city = cities[Math.floor(Math.random() * cities.length)];
  patientUsersData.push({
    name: `Patient ${i + 1}`,
    email: `patient${i + 1}@bloodfinder.com`,
    password: 'password123',
    role: 'patient',
    phone: `91${String(Math.random()).slice(2, 11)}`,
    city: city.name,
    latitude: city.lat + (Math.random() - 0.5) * 0.3,
    longitude: city.lon + (Math.random() - 0.5) * 0.3,
    verified: true,
    emailVerified: true,
  });
}
const createdPatientUsers = await User.insertMany(patientUsersData);

console.log('🆘 Creating 500 sample blood requests...');
const requests = [];
for (let i = 0; i < 500; i++) {
  const patient = createdPatientUsers[Math.floor(Math.random() * createdPatientUsers.length)];
  const city = cities[Math.floor(Math.random() * cities.length)];
  requests.push({
    requesterId: patient._id,
    bloodGroup: bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
    units: Math.floor(Math.random() * 4) + 1,
    hospital: `Hospital ${Math.floor(Math.random() * 50) + 1}`,
    location: `${city.name}, Area ${Math.floor(Math.random() * 10) + 1}`,
    latitude: city.lat + (Math.random() - 0.5) * 0.4,
    longitude: city.lon + (Math.random() - 0.5) * 0.4,
    urgency: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
    requiredDate: new Date(Date.now() + Math.floor(Math.random() * 10) * 24 * 60 * 60 * 1000),
    status: ['pending', 'accepted', 'completed', 'cancelled'][Math.floor(Math.random() * 4)],
    contactPhone: patient.phone,
    notes: 'Please donate blood as soon as possible.',
    isSOS: Math.random() > 0.8,
  });
}
await BloodRequest.insertMany(requests);

console.log('💉 Creating donation records...');
const donations = [];
const donorRecords = await Donor.find().limit(1000).populate('userId');
for (let i = 0; i < 1000; i++) {
  const donor = donorRecords[i];
  if (!donor) break;
  donations.push({
    donorId: donor.userId._id,
    bloodGroup: donor.userId.bloodGroup || 'O+',
    units: Math.floor(Math.random() * 2) + 1,
    hospital: `Hospital ${Math.floor(Math.random() * 50) + 1}`,
    date: new Date(Date.now() - Math.floor(Math.random() * 180) * 24 * 60 * 60 * 1000),
    certificateId: `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
  });
}
await Donation.insertMany(donations);

console.log('\n✅ SEED DATA GENERATION COMPLETE!');
console.log('📊 Summary:');
console.log('   • Admin: 1');
console.log('   • Donors: 5000');
console.log('   • Patients: 60');
console.log('   • Blood Banks: 100');
console.log('   • Blood Requests: 500');
console.log('   • Donations: 1000');
console.log('   • Cities: 10');
console.log('\n🎯 AI Features Ready:');
console.log('   ✓ AI Donor Ranking');
console.log('   ✓ Blood Demand Prediction');
console.log('   ✓ Emergency Priority System');
console.log('   ✓ Heat Map Generation');

process.exit(0);
