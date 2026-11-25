// Register Page - FATA University Hostel
// Designed to match the Official PDF: Hostel Registration Form
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Page from '../components/Page';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Alert from '../components/Alert';
import PasswordInput from '../components/PasswordInput';
import { api, toFormData } from '../api';
import { compressImage } from '../helpers';

const ACADEMIC_PROGRAMS = [
  {
    group: 'Undergraduate Programs',
    items: [
      'BBA - Bachelor of Business Administration (Honours) [Dept of Management Sciences]',
      'BSCS - Bachelors Study of Computer Science [Dept of Computer Science]',
      'BS - Bachelor Studies in Electronics [Dept of Electronics]',
      'BS - Bachelor Studies in English [Dept of English]',
      'BS - Bachelor Studies in Geology [Dept of Geology]',
      'BS - Bachelor Studies in Mathematics [Dept of Mathematics]',
      'BS - Bachelor Studies in Microbiology [Dept of Microbiology]',
      'BS - Bachelor Studies in Physics [Dept of Physics]',
      'BS - Bachelor Studies in Political Sciences [Dept of Political Science]',
      'BS - Bachelor Studies in Psychology [Dept of Sociology]',
      'BS - Bachelor Studies in Sociology [Dept of Sociology]',
      'B.Ed (1.5) - Bachelor of Education 1.5 years [Dept of Education]'
    ]
  },
  {
    group: 'Postgraduate Programs',
    items: [
      'M.Phil - Master of Philosophy (MPhil) Management Sciences [Dept of Management Sciences]',
      'Ph.D - Doctor of Philosophy (PhD) Management Sciences [Dept of Management Sciences]',
      'M.Phil - Master of Philosophy (MPhil) English Linguistics [Dept of English]',
      'M.Phil - Master of Philosophy (MPhil) Geology [Dept of Geology]'
    ]
  }
];

const FACULTY_DEPARTMENTS = [
  'Department of Management Sciences',
  'Department of Computer Science',
  'Department of Education',
  'Department of Electronics',
  'Department of English',
  'Department of Geology',
  'Department of Mathematics',
  'Department of Microbiology',
  'Department of Physics',
  'Department of Political Science',
  'Department of Sociology'
];

const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => `${s} Semester`);
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const HOSTELS = ['FAQIR IPI HOUSE', 'FATIMA HOUSE', 'KHYBER HOUSE'];
const SESSIONS = ['2024-2028', '2023-2027', '2022-2026', '2021-2025', '2025-2029'];
const RELATIONS = ['Father', 'Mother', 'Brother', 'Guardian', 'Uncle', 'Other'];
const DESIGNATIONS = ['Lecturer', 'Assistant Professor', 'Associate Professor', 'Professor', 'Visiting Lecturer', 'Research Associate'];
const QUALIFICATIONS = ['BS/BA', 'MS/MA', 'MPhil', 'PhD', 'Post-Doc'];

const getTodayDate = () => new Date().toISOString().split('T')[0];

const STUDENT_EMPTY = {
  full_name: '',
  father_name: '',
  dob: '',
  department: '',
  registration_no: '',
  semester: '',
  phone: '',
  home_address: '',
  email: '',
  blood_group: '',
  gender: 'Male',
  hostel_name: 'FAQIR IPI HOUSE',
  admission_date: getTodayDate(),
  session: '2024-2028',
  emergency_name: '',
  emergency_relation: 'Father',
  emergency_contact: '',
  emergency_address: '',
  declaration_agreed: true,
  declaration_date: getTodayDate(),
  password: '',
  confirm_password: ''
};

const FACULTY_EMPTY = {
  full_name: '',
  father_name: '',
  email: '',
  phone: '',
  gender: 'Male',
  dob: '',
  designation: '',
  department: '',
  employee_id: '',
  qualification: '',
  home_address: '',
  password: '',
  confirm_password: ''
};

function AlertBox({ alert }) {
  useEffect(() => {
    if (alert) document.getElementById('regAlertAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [alert]);
  if (!alert) return null;
  return (
    <div style={{ marginBottom: '16px' }}>
      <Alert type={alert.type} icon={alert.type === 'success' ? 'check-circle' : 'exclamation-circle'}>
        {alert.msg}
      </Alert>
    </div>
  );
}

const Select = ({ id, value, onChange, placeholder, options }) => (
  <select id={id} className="form-control" value={value} onChange={onChange} required>
    <option value="">{placeholder}</option>
    {options.map((item, idx) => {
      if (item && typeof item === 'object' && item.group) {
        return (
          <optgroup key={item.group || idx} label={item.group}>
            {(item.items || []).map(o => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </optgroup>
        );
      }
      return (
        <option key={item} value={item}>
          {item}
        </option>
      );
    })}
  </select>
);

// ========================================================
// STUDENT HOSTEL REGISTRATION FORM (Matches PDF directly)
// ========================================================
function StudentHostelForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(STUDENT_EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [alert, setAlert] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));
  const setCheck = key => e => setForm(f => ({ ...f, [key]: e.target.checked }));

  const onPhoto = async e => {
    let file = e.target.files[0];
    if (!file) return;
    file = await compressImage(file, 800, 800, 0.85);
    setPhoto(file);
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const show = (msg, type = 'danger') => {
    setAlert({ msg, type });
  };

  const handleSubmit = async e => {
    if (e) e.preventDefault();

    // Validations based on PDF requirements
    if (!photo) {
      show('Picture is mandatory. Please upload your passport-size photo.');
      return;
    }
    if (!form.full_name.trim()) { show('Full Name is required.'); return; }
    if (!form.father_name.trim()) { show("Father's Name is required."); return; }
    if (!form.dob) { show('Date of Birth is required.'); return; }
    if (!form.department.trim()) { show('Department is required.'); return; }
    if (!form.registration_no.trim()) { show('Registration No is required.'); return; }
    if (!form.semester.trim()) { show('Semester is required.'); return; }
    if (!form.phone.trim()) { show('Mobile No is required.'); return; }
    if (!form.home_address.trim()) { show('Present Address is required.'); return; }
    if (!form.email.trim()) { show('Email Address is required.'); return; }
    if (!form.blood_group.trim()) { show('Blood Group is required.'); return; }
    if (!form.hostel_name.trim()) { show('Hostel Name/Block is required.'); return; }
    if (!form.admission_date) { show('Date of Admission in Hostel is required.'); return; }
    if (!form.session.trim()) { show('Session is required.'); return; }
    if (!form.emergency_name.trim()) { show('Emergency Contact Name is required.'); return; }
    if (!form.emergency_contact.trim()) { show('Emergency Contact No is required.'); return; }
    if (!form.password) { show('Password is required.'); return; }
    if (form.password.length < 6) { show('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirm_password) { show('Passwords do not match.'); return; }
    if (!form.declaration_agreed) { show('You must abide by all hostel rules and agree to the declaration.'); return; }

    setBusy(true);

    const payload = {
      full_name: form.full_name.trim(),
      father_name: form.father_name.trim(),
      dob: form.dob,
      department: form.department.trim(),
      registration_no: form.registration_no.trim(),
      semester: form.semester.trim(),
      phone: form.phone.trim(),
      home_address: form.home_address.trim(),
      present_address: form.home_address.trim(),
      email: form.email.trim().toLowerCase(),
      blood_group: form.blood_group.trim(),
      gender: form.gender || 'Male',
      hostel_name: form.hostel_name.trim(),
      admission_date: form.admission_date,
      joining_date: form.admission_date,
      session: form.session.trim(),
      emergency_name: form.emergency_name.trim(),
      emergency_relation: form.emergency_relation.trim(),
      emergency_contact: form.emergency_contact.trim(),
      emergency_address: form.emergency_address.trim(),
      password: form.password
    };

    const fd = toFormData(payload);
    if (photo) fd.append('profile_photo', photo);

    const data = await api.post('/auth/student-register', fd);
    if (data.success) {
      show('🎉 ' + data.message + ' Redirecting to login...', 'success');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      show(data.message === 'Connection error.' ? 'Server error. Please try again.' : (data.message || 'Registration failed.'));
      setBusy(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="studentForm">
      <div className="official-doc-card">
        {/* PDF University Header / Letterhead */}
        <div className="doc-header">
          <div className="doc-header-top">
            <img src="/assets/images/logo.png" alt="FATA University Emblem" className="doc-logo" />
            <div className="doc-header-text">
              <h1 className="doc-univ-title">FATA UNIVERSITY</h1>
              <div className="doc-univ-sub">DARRA ADAM KHEL, FR KOHAT</div>
              <div className="doc-univ-office">OFFICE OF PROVOST</div>
            </div>
          </div>

          <div className="doc-double-divider"></div>

          <div className="doc-title-row">
            <h2 className="doc-form-title">Hostel Registration Form</h2>
          </div>
        </div>

        <div className="doc-card-body">
          <form id="studentHostelRegForm" onSubmit={handleSubmit}>
            <span id="regAlertAnchor"></span>
            <AlertBox alert={alert} />

            {/* Top Row: Applicant Information Header & Picture is mandatory Box */}
            <div className="doc-section-header">
              <div className="doc-section-title-text">
                <i className="fas fa-user-circle"></i> Applicant Information
              </div>
            </div>

            <div className="applicant-top-grid">
              {/* Left Column: Personal info inputs */}
              <div className="applicant-left-fields">
                <div className="form-group full-width">
                  <label htmlFor="s_fullname">Full Name <span className="required-star">*</span></label>
                  <input
                    type="text"
                    id="s_fullname"
                    className="form-control"
                    placeholder="Enter full name"
                    value={form.full_name}
                    onChange={set('full_name')}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="s_fathername">Father's Name <span className="required-star">*</span></label>
                  <input
                    type="text"
                    id="s_fathername"
                    className="form-control"
                    placeholder="Enter father's name"
                    value={form.father_name}
                    onChange={set('father_name')}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="s_dob">Date of Birth <span className="required-star">*</span></label>
                  <input
                    type="date"
                    id="s_dob"
                    className="form-control"
                    value={form.dob}
                    onChange={set('dob')}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="s_gender">Gender <span className="required-star">*</span></label>
                  <Select
                    id="s_gender"
                    value={form.gender}
                    onChange={set('gender')}
                    placeholder="Select Gender"
                    options={['Male', 'Female']}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="s_department">Department / Program <span className="required-star">*</span></label>
                  <Select
                    id="s_department"
                    value={form.department}
                    onChange={set('department')}
                    placeholder="Select Department / Program"
                    options={ACADEMIC_PROGRAMS}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="s_regno">Registration No <span className="required-star">*</span></label>
                  <input
                    type="text"
                    id="s_regno"
                    className="form-control"
                    placeholder="e.g. 2022-FU-1234"
                    value={form.registration_no}
                    onChange={set('registration_no')}
                    required
                  />
                </div>
              </div>

              {/* Right Column: Picture is mandatory Box (Matches PDF) */}
              <div className="photo-box-container">
                <label htmlFor="studentPhoto" className="photo-upload-btn-label">
                  <div className={`photo-mandatory-box ${preview ? 'has-photo' : ''}`}>
                    {preview ? (
                      <>
                        <img src={preview} alt="Applicant Passport Photo" className="photo-mandatory-img" />
                        <div className="photo-change-overlay">
                          <i className="fas fa-camera"></i> Change Photo
                        </div>
                      </>
                    ) : (
                      <div className="photo-mandatory-placeholder">
                        <i className="fas fa-user photo-icon"></i>
                        <span className="mandatory-text">Picture is<br />mandatory</span>
                        <span className="sub-hint"><i className="fas fa-cloud-upload-alt"></i> Click to upload</span>
                      </div>
                    )}
                  </div>
                </label>
                <input
                  type="file"
                  id="studentPhoto"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={onPhoto}
                />
              </div>
            </div>

            {/* Continuing Applicant Information */}
            <div className="doc-form-grid" style={{ marginTop: '14px' }}>
              <div className="form-group">
                <label htmlFor="s_semester">Semester <span className="required-star">*</span></label>
                <Select
                  id="s_semester"
                  value={form.semester}
                  onChange={set('semester')}
                  placeholder="Select Semester"
                  options={SEMESTERS}
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_phone">Mobile No <span className="required-star">*</span></label>
                <input
                  type="tel"
                  id="s_phone"
                  className="form-control"
                  placeholder="03XX-XXXXXXX"
                  value={form.phone}
                  onChange={set('phone')}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="s_address">Present Address <span className="required-star">*</span></label>
                <textarea
                  id="s_address"
                  className="form-control"
                  rows="2"
                  placeholder="Complete current residential address"
                  value={form.home_address}
                  onChange={set('home_address')}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label htmlFor="s_email">Email Address <span className="required-star">*</span></label>
                <input
                  type="email"
                  id="s_email"
                  className="form-control"
                  placeholder="your.email@gmail.com"
                  value={form.email}
                  onChange={set('email')}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_blood">Blood Group <span className="required-star">*</span></label>
                <Select
                  id="s_blood"
                  value={form.blood_group}
                  onChange={set('blood_group')}
                  placeholder="Select Blood Group"
                  options={BLOOD_GROUPS}
                />
              </div>
            </div>

            {/* Section 2: Accommodation Details */}
            <div className="doc-section-header">
              <div className="doc-section-title-text">
                <i className="fas fa-hotel"></i> Accommodation Details
              </div>
            </div>

            <div className="doc-form-grid">
              <div className="form-group">
                <label htmlFor="s_hostel">Hostel Name / Block <span className="required-star">*</span></label>
                <Select
                  id="s_hostel"
                  value={form.hostel_name}
                  onChange={set('hostel_name')}
                  placeholder="Select Hostel Name / Block"
                  options={HOSTELS}
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_admission_date">Date of Admission in Hostel <span className="required-star">*</span></label>
                <input
                  type="date"
                  id="s_admission_date"
                  className="form-control"
                  value={form.admission_date}
                  onChange={set('admission_date')}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="s_session">Session <span className="required-star">*</span></label>
                <Select
                  id="s_session"
                  value={form.session}
                  onChange={set('session')}
                  placeholder="Select or enter session"
                  options={SESSIONS}
                />
              </div>
            </div>

            {/* Section 3: Emergency Contact */}
            <div className="doc-section-header">
              <div className="doc-section-title-text">
                <i className="fas fa-phone-alt"></i> Emergency Contact
              </div>
            </div>

            <div className="doc-form-grid">
              <div className="form-group">
                <label htmlFor="s_em_name">Name <span className="required-star">*</span></label>
                <input
                  type="text"
                  id="s_em_name"
                  className="form-control"
                  placeholder="Emergency contact full name"
                  value={form.emergency_name}
                  onChange={set('emergency_name')}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_em_relation">Relation <span className="required-star">*</span></label>
                <Select
                  id="s_em_relation"
                  value={form.emergency_relation}
                  onChange={set('emergency_relation')}
                  placeholder="Select Relation"
                  options={RELATIONS}
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_em_contact">Contact No <span className="required-star">*</span></label>
                <input
                  type="tel"
                  id="s_em_contact"
                  className="form-control"
                  placeholder="03XX-XXXXXXX"
                  value={form.emergency_contact}
                  onChange={set('emergency_contact')}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="s_em_address">Address <span className="required-star">*</span></label>
                <input
                  type="text"
                  id="s_em_address"
                  className="form-control"
                  placeholder="Emergency contact residence address"
                  value={form.emergency_address}
                  onChange={set('emergency_address')}
                  required
                />
              </div>
            </div>

            {/* Section 4: Account Security (For portal access) */}
            <div className="account-security-section">
              <div className="doc-section-header">
                <div className="doc-section-title-text">
                  <i className="fas fa-lock"></i> Account Security
                </div>
              </div>

              <div className="doc-form-grid">
                <div className="form-group">
                  <label htmlFor="s_password">Portal Password <span className="required-star">*</span></label>
                  <PasswordInput
                    id="s_password"
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={set('password')}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="s_confirm_password">Confirm Password <span className="required-star">*</span></label>
                  <PasswordInput
                    id="s_confirm_password"
                    placeholder="Repeat password"
                    value={form.confirm_password}
                    onChange={set('confirm_password')}
                  />
                </div>
              </div>
            </div>

            {/* Section 5: Declaration (Matches PDF word-for-word) */}
            <div className="doc-section-header">
              <div className="doc-section-title-text">
                <i className="fas fa-file-contract"></i> Declaration
              </div>
            </div>

            <div className="declaration-container">
              <p className="declaration-text">
                <strong>I hereby declare that the information provided above is correct to the best of my knowledge.
                I will abide by all hostel rules and regulations set by FATA University.</strong>
              </p>

              <label className="declaration-checkbox-row">
                <input
                  type="checkbox"
                  id="declaration_checkbox"
                  checked={form.declaration_agreed}
                  onChange={setCheck('declaration_agreed')}
                  required
                />
                <span className="declaration-checkbox-label">
                  I agree to the declaration and accept the rules & regulations of FATA University Hostel.
                </span>
              </label>

              <div className="declaration-date-row">
                <div className="form-group" style={{ maxWidth: 220 }}>
                  <label htmlFor="s_declaration_date">Date</label>
                  <input
                    type="date"
                    id="s_declaration_date"
                    className="form-control"
                    value={form.declaration_date}
                    onChange={set('declaration_date')}
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Section 6: For Office Use Only (Matches PDF) */}
            <div className="office-use-box">
              <div className="office-use-header">
                <div className="office-use-title">
                  <i className="fas fa-stamp"></i> For Office Use Only
                </div>
                <span className="office-use-badge">Official Administration</span>
              </div>

              <div className="office-use-grid">
                <div className="office-field-item">
                  <span className="office-field-label">Hostel Allotted</span>
                  <div className="office-field-value">{form.hostel_name || 'FAQIR IPI HOUSE'}</div>
                </div>

                <div className="office-field-item">
                  <span className="office-field-label">Room No</span>
                  <div className="office-field-value">Pending Allotment</div>
                </div>

                <div className="office-field-item">
                  <span className="office-field-label">Provost's Signature</span>
                  <div className="office-field-value">Pending Provost Verification</div>
                </div>
              </div>

              <div className="office-note">
                * Note: Room assignment and official seal will be authorized by the Office of Provost upon admission review.
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions-bar">
              <button
                type="submit"
                id="studentSubmitBtn"
                className="btn-submit-registration"
                disabled={busy}
              >
                {busy ? (
                  <><i className="fas fa-spinner fa-spin"></i> Submitting Registration...</>
                ) : (
                  <><i className="fas fa-check-circle"></i> Submit Hostel Registration</>
                )}
              </button>

              <button
                type="button"
                className="btn-print-form"
                onClick={handlePrint}
                title="Print or Save Form as PDF"
              >
                <i className="fas fa-print"></i> Print / Save PDF Form
              </button>
            </div>
          </form>

          <p className="login-prompt">
            Already registered? <Link to="/login">Login to Hostel Portal</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ========================================================
// FACULTY REGISTRATION FORM (CNIC removed as requested)
// ========================================================
function FacultyForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(FACULTY_EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [alert, setAlert] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const onPhoto = async e => {
    let file = e.target.files[0];
    if (!file) return;
    file = await compressImage(file, 800, 800, 0.85);
    setPhoto(file);
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const show = (msg, type = 'danger') => {
    setAlert({ msg, type });
  };

  const handleSubmit = async e => {
    if (e) e.preventDefault();

    if (!form.full_name.trim()) { show('Full Name is required.'); return; }
    if (!form.father_name.trim()) { show("Father's Name is required."); return; }
    if (!form.email.trim()) { show('Email Address is required.'); return; }
    if (!form.phone.trim()) { show('Phone Number is required.'); return; }
    if (!form.employee_id.trim()) { show('Employee ID is required.'); return; }
    if (!form.designation.trim()) { show('Designation is required.'); return; }
    if (!form.department.trim()) { show('Department is required.'); return; }
    if (!form.password) { show('Password is required.'); return; }
    if (form.password.length < 6) { show('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirm_password) { show('Passwords do not match.'); return; }

    setBusy(true);

    const payload = {
      full_name: form.full_name.trim(),
      father_name: form.father_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      gender: form.gender || 'Male',
      dob: form.dob,
      designation: form.designation.trim(),
      department: form.department.trim(),
      employee_id: form.employee_id.trim(),
      qualification: form.qualification.trim(),
      home_address: form.home_address.trim(),
      password: form.password
    };

    const fd = toFormData(payload);
    if (photo) fd.append('profile_photo', photo);

    const data = await api.post('/auth/faculty-register', fd);
    if (data.success) {
      show('🎉 ' + data.message + ' Redirecting to login...', 'success');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      show(data.message === 'Connection error.' ? 'Server error. Please try again.' : (data.message || 'Registration failed.'));
      setBusy(false);
    }
  };

  return (
    <div id="facultyForm">
      <div className="official-doc-card">
        <div className="faculty-card-header">
          <div className="icon"><i className="fas fa-chalkboard-teacher"></i></div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Faculty Hostel Registration</h3>
            <p style={{ margin: '3px 0 0', opacity: 0.9, fontSize: '0.88rem' }}>Register your faculty residence account</p>
          </div>
        </div>

        <div className="doc-card-body" style={{ paddingTop: '24px' }}>
          <form id="facultyRegForm" onSubmit={handleSubmit}>
            <AlertBox alert={alert} />

            <div className="applicant-top-grid">
              <div className="applicant-left-fields">
                <div className="form-group full-width">
                  <label>Full Name <span className="required-star">*</span></label>
                  <input type="text" className="form-control" placeholder="Your full name" value={form.full_name} onChange={set('full_name')} required />
                </div>
                <div className="form-group full-width">
                  <label>Father's Name <span className="required-star">*</span></label>
                  <input type="text" className="form-control" placeholder="Father's name" value={form.father_name} onChange={set('father_name')} required />
                </div>
                <div className="form-group">
                  <label>Email Address <span className="required-star">*</span></label>
                  <input type="email" className="form-control" placeholder="your@email.com" value={form.email} onChange={set('email')} required />
                </div>
                <div className="form-group">
                  <label>Phone Number <span className="required-star">*</span></label>
                  <input type="tel" className="form-control" placeholder="03XX-XXXXXXX" value={form.phone} onChange={set('phone')} required />
                </div>
              </div>

              <div className="photo-box-container">
                <label htmlFor="facultyPhoto" className="photo-upload-btn-label">
                  <div className={`photo-mandatory-box ${preview ? 'has-photo' : ''}`}>
                    {preview ? (
                      <>
                        <img src={preview} alt="Faculty Profile" className="photo-mandatory-img" />
                        <div className="photo-change-overlay"><i className="fas fa-camera"></i> Change Photo</div>
                      </>
                    ) : (
                      <div className="photo-mandatory-placeholder">
                        <i className="fas fa-user photo-icon"></i>
                        <span className="mandatory-text">Profile Photo</span>
                        <span className="sub-hint"><i className="fas fa-cloud-upload-alt"></i> Upload</span>
                      </div>
                    )}
                  </div>
                </label>
                <input type="file" id="facultyPhoto" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
              </div>
            </div>

            <div className="doc-section-header" style={{ color: '#937C3D', borderBottomColor: '#937C3D' }}>
              <div className="doc-section-title-text"><i className="fas fa-briefcase"></i> Professional Information</div>
            </div>

            <div className="doc-form-grid">
              <div className="form-group">
                <label>Designation <span className="required-star">*</span></label>
                <Select value={form.designation} onChange={set('designation')} placeholder="Select Designation" options={DESIGNATIONS} />
              </div>
              <div className="form-group">
                <label>Department <span className="required-star">*</span></label>
                <Select value={form.department} onChange={set('department')} placeholder="Select Department" options={FACULTY_DEPARTMENTS} />
              </div>
              <div className="form-group">
                <label>Employee ID <span className="required-star">*</span></label>
                <input type="text" className="form-control" placeholder="FU-EMP-XXXX" value={form.employee_id} onChange={set('employee_id')} required />
              </div>
              <div className="form-group">
                <label>Qualification <span className="required-star">*</span></label>
                <Select value={form.qualification} onChange={set('qualification')} placeholder="Select Qualification" options={QUALIFICATIONS} />
              </div>
              <div className="form-group">
                <label>Gender <span className="required-star">*</span></label>
                <Select value={form.gender} onChange={set('gender')} placeholder="Select Gender" options={['Male', 'Female']} />
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" className="form-control" value={form.dob} onChange={set('dob')} />
              </div>
              <div className="form-group full-width">
                <label>Residential Address</label>
                <textarea className="form-control" rows="2" placeholder="Your residential address" value={form.home_address} onChange={set('home_address')}></textarea>
              </div>
            </div>

            <div className="doc-section-header" style={{ color: '#937C3D', borderBottomColor: '#937C3D' }}>
              <div className="doc-section-title-text"><i className="fas fa-lock"></i> Account Security</div>
            </div>

            <div className="doc-form-grid">
              <div className="form-group">
                <label>Password <span className="required-star">*</span></label>
                <PasswordInput placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
              </div>
              <div className="form-group">
                <label>Confirm Password <span className="required-star">*</span></label>
                <PasswordInput placeholder="Repeat password" value={form.confirm_password} onChange={set('confirm_password')} />
              </div>
            </div>

            <div className="form-actions-bar" style={{ marginTop: '24px' }}>
              <button
                type="submit"
                className="btn-submit-registration"
                style={{ background: 'linear-gradient(135deg, #937C3D, #b89d5a)' }}
                disabled={busy}
              >
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Registering...</> : <><i className="fas fa-user-plus"></i> Create Faculty Account</>}
              </button>
            </div>
          </form>

          <p className="login-prompt">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ========================================================
// MAIN REGISTRATION PAGE EXPORT
// ========================================================
export default function Register() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('type') === 'faculty' ? 'faculty' : 'student');

  useEffect(() => {
    document.title = tab === 'faculty'
      ? 'Faculty Hostel Registration — FATA University'
      : 'Hostel Registration Form — FATA University';
  }, [tab]);

  return (
    <Page styles={['style.css', 'register.css']} title="Hostel Registration Form - FATA University">
      <Header currentPage="register" />

      <div className="register-wrapper">
        {/* Registration Tab Switcher */}
        <div className="tab-switcher">
          <button
            className={tab === 'student' ? 'btn btn-primary' : 'btn btn-outline'}
            id="tabStudent"
            onClick={() => setTab('student')}
            style={tab === 'student' ? { background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' } : undefined}
          >
            <i className="fas fa-file-signature"></i> Student Hostel Form
          </button>
          <button
            className={tab === 'faculty' ? 'btn btn-primary' : 'btn btn-outline'}
            id="tabFaculty"
            onClick={() => setTab('faculty')}
            style={tab === 'faculty' ? { background: 'var(--secondary)', color: '#fff', borderColor: 'var(--secondary)' } : undefined}
          >
            <i className="fas fa-chalkboard-teacher"></i> Faculty Registration
          </button>
        </div>

        {/* Display active tab */}
        <div style={{ display: tab === 'student' ? 'block' : 'none' }}>
          <StudentHostelForm />
        </div>
        <div style={{ display: tab === 'faculty' ? 'block' : 'none' }}>
          <FacultyForm />
        </div>
      </div>

      <Footer />
    </Page>
  );
}
