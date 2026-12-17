// ============================================
// FATA University Hostel - Shared Helpers
// (replaces clean(), sync_room_availability() from api/db.php and
//  the small inline helpers that were repeated across the PHP files)
// ============================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

const cloudinaryConfig = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
};
const cloudinaryConfigured = Object.values(cloudinaryConfig).every(Boolean);
if (cloudinaryConfigured) cloudinary.config(cloudinaryConfig);

const TIMEZONE = 'Asia/Karachi'; // same timezone as api/config/headers.php

// Case-insensitive collation (MySQL utf8mb4_unicode_ci was case-insensitive)
const CI = { locale: 'en', strength: 2 };

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// --------------------------------------------
// INPUT CLEANING  (replaces clean($conn, $val))
// Only plain strings/numbers are accepted, which also stops NoSQL-operator
// injection such as {"email": {"$ne": null}}
// --------------------------------------------
function str(v) {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
}

function lower(v) {
  return str(v).toLowerCase();
}

function int(v, fallback = 0) {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? fallback : n;
}

function float(v, fallback = 0) {
  const n = parseFloat(v);
  return Number.isNaN(n) ? fallback : n;
}

// Returns the id string if it is a valid Mongo ObjectId, otherwise null
function toId(v) {
  const s = str(v);
  return s && mongoose.isValidObjectId(s) ? s : null;
}

function ucfirst(s) {
  s = str(s);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// --------------------------------------------
// ROLES
// --------------------------------------------
function modelForRole(role) {
  // 'Faculty'/'faculty' -> Faculty collection, everything else -> Student
  return String(role).toLowerCase() === 'faculty'
    ? require('../models/Faculty')
    : require('../models/Student');
}

function dashboardPath(role) {
  if (role === 'Admin') return '/admin/dashboard';
  if (role === 'Faculty') return '/faculty/dashboard';
  return '/student/dashboard';
}

function clientUrl() {
  const first = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  return first.replace(/\/+$/, '');
}

// --------------------------------------------
// DATE / NUMBER FORMATTING
// --------------------------------------------
// 'YYYY-MM-DD' in Asia/Karachi (replaces PHP date('Y-m-d') / CURDATE())
function todayStr() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date());
}

// PHP number_format()
function numberFormat(n, decimals = 0) {
  return Number(n || 0).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

// PHP date('d M Y, h:i A')
function dateTimeLabel(d = new Date()) {
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TIMEZONE });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: TIMEZONE });
  return `${date}, ${time}`;
}

// PHP date('d M Y')
function dateLabel(d = new Date()) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TIMEZONE });
}

function currentYear() {
  return new Date().toLocaleDateString('en-US', { year: 'numeric', timeZone: TIMEZONE });
}

// PHP: 'RCP-' . strtoupper(substr(md5(uniqid()), 0, 8))
function generateReceiptNo() {
  return 'RCP-' + crypto.randomBytes(4).toString('hex').toUpperCase();
}

// PHP htmlspecialchars()
function escapeHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Login notification email: "Browser on OS" (same detection rules as auth.php)
function parseDevice(agent = '') {
  let os = 'Unknown OS';
  let browser = 'Unknown Browser';

  if (/windows/i.test(agent)) os = 'Windows';
  else if (/macintosh/i.test(agent)) os = 'macOS';
  else if (/android/i.test(agent)) os = 'Android';
  else if (/iphone|ipad/i.test(agent)) os = 'iOS';
  else if (/linux/i.test(agent)) os = 'Linux';

  if (/chrome/i.test(agent) && !/edge|opr/i.test(agent)) browser = 'Google Chrome';
  else if (/firefox/i.test(agent)) browser = 'Mozilla Firefox';
  else if (/edge|edg/i.test(agent)) browser = 'Microsoft Edge';
  else if (/safari/i.test(agent) && !/chrome/i.test(agent)) browser = 'Safari';
  else if (/opr|opera/i.test(agent)) browser = 'Opera';

  return `${browser} on ${os}`;
}

// --------------------------------------------
// FILE UPLOADS  (replaces move_uploaded_file / unlink on ../assets/uploads/*)
// Files are stored under <backend>/uploads and served at /assets/uploads/*
// so the paths saved in the database look exactly like before:
//   assets/uploads/profile/student_1710000000_1234.jpg
// --------------------------------------------
// Vercel's filesystem is read-only except /tmp
const UPLOAD_ROOT = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, '..', 'uploads');

function extOf(filename) {
  return path.extname(filename || '').replace('.', '').toLowerCase();
}

function hasFile(file) {
  return !!(file && file.originalname);
}

async function saveUpload(file, folder, filename) {
  if (file && file.buffer) {
    if (cloudinaryConfigured) {
      const resourceType = extOf(filename) === 'pdf' ? 'raw' : 'image';
      const uniqueName = `${path.parse(filename).name}_${crypto.randomBytes(4).toString('hex')}`;
      const publicId = resourceType === 'raw' ? `${uniqueName}.pdf` : uniqueName;
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({
          folder: `hostel_db/${folder}`,
          public_id: publicId,
          resource_type: resourceType,
          overwrite: false
        }, (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        });
        stream.end(file.buffer);
      });
    }
    const isPdf = extOf(file.originalname) === 'pdf';
    const mime = file.mimetype || (isPdf ? 'application/pdf' : 'image/jpeg');
    return `data:${mime};base64,${file.buffer.toString('base64')}`;
  }
  return '';
}

function deleteUpload(relPath) {
  if (!relPath || typeof relPath !== 'string') return;
  if (cloudinaryConfigured && /^https:\/\/res\.cloudinary\.com\//.test(relPath)) {
    try {
      const afterUpload = new URL(relPath).pathname.split('/upload/')[1];
      if (!afterUpload) return;
      const withoutVersion = afterUpload.replace(/^v\d+\//, '');
      const resourceType = new URL(relPath).pathname.includes('/raw/upload/') ? 'raw' : 'image';
      const publicId = resourceType === 'raw' ? withoutVersion : withoutVersion.replace(/\.[^.]+$/, '');
      cloudinary.uploader.destroy(publicId, { resource_type: resourceType }).catch(() => {});
    } catch (e) { /* ignore, same as @unlink() */ }
    return;
  }
  const rel = relPath.replace(/^assets\/uploads\//, '');
  const full = path.resolve(UPLOAD_ROOT, rel);
  // never delete anything outside the uploads folder
  if (!full.startsWith(path.resolve(UPLOAD_ROOT) + path.sep)) return;
  try {
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch (e) { /* ignore, same as @unlink() */ }
}

// --------------------------------------------
// ROOM AVAILABILITY SYNC  (replaces sync_room_availability() in db.php)
// Recalculates available_spaces + status from the approved applications.
// Also auto-cleans orphan applications whose users were deleted from DB.
// --------------------------------------------
async function syncRoomAvailability(roomId) {
  if (!roomId) return;
  const Room = require('../models/Room');
  const Application = require('../models/Application');
  const Student = require('../models/Student');
  const Faculty = require('../models/Faculty');

  const room = await Room.findById(roomId);
  if (!room) return;

  const approvedApps = await Application.find({
    room_id: room._id,
    status: 'Approved',
    application_type: 'Apply'
  });

  let occupied = 0;
  const orphanIds = [];

  for (const a of approvedApps) {
    const Model = String(a.user_role).toLowerCase() === 'faculty' ? Faculty : Student;
    const exists = await Model.exists({ _id: a.user_id });
    if (exists) {
      occupied++;
    } else {
      orphanIds.push(a._id);
    }
  }

  if (orphanIds.length) {
    await Application.deleteMany({ _id: { $in: orphanIds } });
  }

  const available = Math.max(0, room.capacity - occupied);
  room.available_spaces = available;
  room.status = available <= 0 ? 'Full' : 'Available';
  await room.save();
}

// "Auto-heal": sync every room (called before room lists and dashboard stats are returned)
async function syncAllRooms() {
  const Room = require('../models/Room');
  const Application = require('../models/Application');
  const Student = require('../models/Student');
  const Faculty = require('../models/Faculty');

  const rooms = await Room.find({}, 'capacity available_spaces status');
  if (!rooms.length) return;

  const approvedApps = await Application.find({
    status: 'Approved',
    application_type: 'Apply'
  });

  const validOccupiedCounts = new Map();
  const orphanIds = [];

  if (approvedApps.length) {
    const studentIds = approvedApps
      .filter(a => String(a.user_role).toLowerCase() === 'student')
      .map(a => a.user_id);
    const facultyIds = approvedApps
      .filter(a => String(a.user_role).toLowerCase() === 'faculty')
      .map(a => a.user_id);

    const [existingStudents, existingFaculty] = await Promise.all([
      studentIds.length ? Student.find({ _id: { $in: studentIds } }, '_id') : [],
      facultyIds.length ? Faculty.find({ _id: { $in: facultyIds } }, '_id') : []
    ]);

    const validUserIds = new Set([
      ...existingStudents.map(s => String(s._id)),
      ...existingFaculty.map(f => String(f._id))
    ]);

    for (const a of approvedApps) {
      if (validUserIds.has(String(a.user_id))) {
        const rId = String(a.room_id);
        validOccupiedCounts.set(rId, (validOccupiedCounts.get(rId) || 0) + 1);
      } else {
        // User was deleted directly from the database; mark orphan for removal
        orphanIds.push(a._id);
      }
    }

    if (orphanIds.length) {
      await Application.deleteMany({ _id: { $in: orphanIds } });
    }
  }

  const ops = [];
  for (const room of rooms) {
    const occupied = validOccupiedCounts.get(String(room._id)) || 0;
    const available = Math.max(0, room.capacity - occupied);
    const status = available <= 0 ? 'Full' : 'Available';
    if (room.available_spaces !== available || room.status !== status) {
      ops.push({
        updateOne: {
          filter: { _id: room._id },
          update: { $set: { available_spaces: available, status } }
        }
      });
    }
  }
  if (ops.length) await Room.bulkWrite(ops);
}

// --------------------------------------------
// MONGOOSE PLUGIN: JSON output
// _id -> id (string) and never leak password / reset token columns
// (replaces the unset($row['password'], ...) calls in admin.php / user.php)
// --------------------------------------------
function toJSONPlugin(schema) {
  schema.set('toJSON', {
    versionKey: false,
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.password;
      delete ret.reset_token;
      delete ret.reset_token_expiry;
      return ret;
    }
  });
}

// Wraps async route handlers so thrown errors reach the Express error handler
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = {
  TIMEZONE,
  CI,
  MONTHS,
  UPLOAD_ROOT,
  str,
  lower,
  int,
  float,
  toId,
  ucfirst,
  modelForRole,
  dashboardPath,
  clientUrl,
  todayStr,
  numberFormat,
  dateTimeLabel,
  dateLabel,
  currentYear,
  generateReceiptNo,
  escapeHtml,
  parseDevice,
  extOf,
  hasFile,
  saveUpload,
  deleteUpload,
  syncRoomAvailability,
  syncAllRooms,
  toJSONPlugin,
  asyncHandler
};
