import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');
    const userByEmail = await mongoose.connection.db.collection('users').findOne({ email: 'shalinivengala6@gmail.com' });
    const userByPhone = await mongoose.connection.db.collection('users').findOne({ phone: '08919759794' });
    
    console.log('User by email shalinivengala6@gmail.com:', userByEmail ? { id: userByEmail._id, name: userByEmail.name, email: userByEmail.email, role: userByEmail.role } : 'Not Found');
    console.log('User by phone 08919759794:', userByPhone ? { id: userByPhone._id, name: userByPhone.name, email: userByPhone.email, role: userByPhone.role } : 'Not Found');
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
run();
