import FinancialRecord from '../models/financialRecord.model.js';

// POST /api/records — admin only
export const createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;

    const record = await FinancialRecord.create({
      user: req.user._id,
      amount,
      type,
      category,
      date: new Date(date),
      notes,
    });

    return res.status(201).json({
      success: true,
      message: 'Record created successfully',
      data: record,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/records — viewer, analyst, admin
export const getRecords = async (req, res) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { isDeleted: false };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
      FinancialRecord.find(filter)
        .populate('user', 'name email')
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      FinancialRecord.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: records,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error in getRecords: ', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/records/:id — viewer, analyst, admin
export const getRecordById = async (req, res) => {
  try {
    const record = await FinancialRecord.findOne({
      _id: req.params.id,
      isDeleted: false,
    })
      .populate('user', 'name email')
      .select('-__v');

    if (!record)
      return res
        .status(404)
        .json({ success: false, message: 'Record not found' });

    return res.status(200).json({ success: true, data: record });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// PATCH /api/records/:id — admin only
export const updateRecord = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.date) updates.date = new Date(updates.date);

    const record = await FinancialRecord.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      updates,
      { returnDocument: 'after', runValidators: true },
    ).select('-__v');

    if (!record)
      return res
        .status(404)
        .json({ success: false, message: 'Record not found' });

    return res.status(200).json({
      success: true,
      message: 'Record updated successfully',
      data: record,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// DELETE /api/records/:id — admin only (soft delete)
export const deleteRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { returnDocument: 'after' },
    );

    if (!record)
      return res
        .status(404)
        .json({ success: false, message: 'Record not found' });

    return res
      .status(200)
      .json({ success: true, message: 'Record deleted successfully' });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};
