// STUDENT table -> Student collection
const mongoose = require('mongoose');
const { toJSONPlugin, CI } = require('../utils/helper');

const studentSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true, maxlength: 150 },
    father_name: { type: String, required: true, trim: true, maxlength: 150 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 150 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    gender: { type: String, default: 'Male', enum: ['Male', 'Female'] },
    dob: { type: String, required: true }, // 'YYYY-MM-DD' (DATE column)
    department: { type: String, required: true, trim: true, maxlength: 200 },
    semester: { type: String, required: true, trim: true, maxlength: 50 },
    registration_no: { type: String, required: true, trim: true, maxlength: 50 },
    home_address: { type: String, required: true, trim: true },
    blood_group: { type: String, default: '', trim: true, maxlength: 20 },
    hostel_name: { type: String, default: 'FAQIR IPI HOUSE', trim: true, maxlength: 100 },
    admission_date: { type: String, default: '' },
    session: { type: String, default: '', trim: true, maxlength: 50 },
    emergency_name: { type: String, default: '', trim: true, maxlength: 150 },
    emergency_relation: { type: String, default: '', trim: true, maxlength: 100 },
    emergency_contact: { type: String, default: '', trim: true, maxlength: 50 },
    emergency_address: { type: String, default: '', trim: true },
    declaration_agreed: { type: Boolean, default: true },
    profile_photo: { type: String, default: '' },
    password: { type: String, required: true },
    reset_token: { type: String, default: null },
    reset_token_expiry: { type: Date, default: null },
    joining_date: { type: String, default: null }, // 'YYYY-MM-DD'
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, collection: 'student' }
);

studentSchema.index({ registration_no: 1 }, { unique: true, collation: CI });

studentSchema.plugin(toJSONPlugin);
module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
