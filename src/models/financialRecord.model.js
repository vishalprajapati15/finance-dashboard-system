import mongoose from 'mongoose';

const CATEGORIES = [
  'salary',
  'freelance',
  'investment',
  'business',
  'food',
  'transport',
  'utilities',
  'healthcare',
  'education',
  'entertainment',
  'shopping',
  'rent',
  'taxes',
  'insurance',
  'other',
];

const financialRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Record must be associated with a user'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: {
        values: ['income', 'expense'],
        message: 'Type must be income or expense',
      },
      required: [true, 'Type is required'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Invalid category' },
      required: [true, 'Category is required'],
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  { timestamps: true },
);

// Compound indexes for common dashboard queries
financialRecordSchema.index({ user: 1, date: -1 });
financialRecordSchema.index({ user: 1, type: 1, date: -1 });
financialRecordSchema.index({ user: 1, category: 1, date: -1 });

export const VALID_CATEGORIES = CATEGORIES;
const FinancialRecord =
  mongoose.models.FinancialRecord ||
  mongoose.model('FinancialRecord', financialRecordSchema);
export default FinancialRecord;
