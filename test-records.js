import mongoose from 'mongoose';
import 'dotenv/config';
import FinancialRecord from './src/models/financialRecord.model.js';
import User from './src/models/user.model.js';

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'finance_dashboard' });
    console.log("DB connected");

    const page = 1;
    const limit = 20;

    const filter = { isDeleted: false };
    const skip = (Number(page) - 1) * Number(limit);
    
    console.log("Executing query...");
    const [records, total] = await Promise.all([
      FinancialRecord.find(filter)
        .populate('user', 'name email')
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      FinancialRecord.countDocuments(filter),
    ]);
    
    console.log("Success! Total:", total);

  } catch (err) {
    console.error("ERROR in try block: ", err);
  } finally {
    await mongoose.disconnect();
  }
}

test();
