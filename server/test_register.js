// Using native fetch

const run = async () => {
  const payload = {
    name: 'Shalini Vengala',
    email: 'shalinivengala6@gmail.com',
    password: 'password123',
    role: 'donor',
    phone: '08919759794',
    city: 'Vijayawada',
    bloodGroup: 'AB+',
    latitude: 17.385,
    longitude: 78.4867,
    age: 20,
    gender: 'female',
    weight: 57,
    hemoglobinLevel: 13.5,
    surgeryLast6Months: false,
    infectiousDiseases: false,
    onMedication: false,
    recentTransfusion: false
  };

  try {
    const res = await fetch('http://127.0.0.1:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    console.log('Status Code:', res.status);
    const data = await res.json();
    console.log('Response body:', data);
  } catch (err) {
    console.error('Fetch failed:', err.message);
  }
};

run();
