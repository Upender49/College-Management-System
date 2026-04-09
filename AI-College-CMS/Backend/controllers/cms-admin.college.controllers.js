/**
 * CMS-Admin College Controller
 * Migrated from CMS-Admin/Backend/controllers/collegeController.js
 * Adapted to use AI-College-ERP's 'college' model schema:
 *   - collegeName   → name
 *   - naacGrade     → accreditation.naac_grade
 *   - nirfRanking   → accreditation.nirf_ranking
 *   - campuses      → address
 *   - contactPersons → contact_persons
 */

const College = require('../models/college.models');
const CollegeAdmin = require('../models/collegeAdmin.models');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// ─── GET /api/colleges?status= ────────────────────────────────────────────────
exports.getColleges = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const colleges = await College.find(filter)
      .select('name category code college_code status accreditation affiliatedTo logo createdAt')
      .sort({ createdAt: -1 });

    // Map to frontend-friendly shape that CMS-Admin dashboard expects
    const data = colleges.map(c => ({
      _id: c._id,
      collegeName: c.name,
      category: c.category,
      code: c.code,
      codeType: c.college_code,
      status: c.status,
      naacGrade: c.accreditation?.naac_grade,
      nirfRanking: c.accreditation?.nirf_ranking,
      affiliatedTo: c.affiliatedTo,
      logo: c.logo,
      createdAt: c.createdAt,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/colleges/:id ────────────────────────────────────────────────────
exports.getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id).populate('logo').populate('background_image');
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    // Append VIEWED log
    college.logs.push({
      action: 'VIEWED',
      message: `College profile viewed by portal admin ${req.admin.name}`,
      performedBy: req.admin.name,
      timestamp: new Date(),
    });
    await college.save();

    const adminExists = await CollegeAdmin.findOne({ collegeId: college._id });

    // Return with both native and mapped fields so frontend works correctly
    res.json({
      success: true,
      data: {
        ...college.toObject(),
        collegeName: college.name,
        naacGrade: college.accreditation?.naac_grade,
        nirfRanking: college.accreditation?.nirf_ranking,
        campuses: (college.address || []).map(a => ({
          campusName: a.isMainCampus ? 'Main Campus' : 'Campus',
          addressLine: a.line,
          city: a.city,
          state: a.state,
          pincode: a.pin_code,
        })),
        contactPersons: (college.contact_persons || []).map(cp => ({
          prefix: cp.prefix,
          firstName: cp.first_name,
          lastName: cp.last_name,
          email: cp.email,
          phones: [cp.phone_1, cp.phone_2].filter(Boolean),
          gender: cp.gender,
        })),
        phones: [college.phone_1, college.phone_2].filter(Boolean),
      },
      adminCreated: !!adminExists,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PATCH /api/colleges/:id/status ──────────────────────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;

    // Map CMS-Admin status values to college model enum values
    const statusMap = { approved: 'approved', rejected: 'not approved' };
    if (!statusMap[status]) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    college.status = statusMap[status];
    college.logs.push({
      action: status === 'approved' ? 'APPROVED' : 'REJECTED',
      message: reason
        ? `${status === 'approved' ? 'Approved' : 'Rejected'} by ${req.admin.name}. Reason: ${reason}`
        : `College ${status} by portal admin ${req.admin.name}`,
      performedBy: req.admin.name,
      timestamp: new Date(),
    });

    await college.save();

    res.json({
      success: true,
      message: `College has been ${status} successfully`,
      data: { status: college.status },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/colleges/:id/create-admin ─────────────────────────────────────
exports.createCollegeAdmin = async (req, res) => {
  try {
    const { contactPersonIndex } = req.body;

    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    if (!['approved', 'active'].includes(college.status)) {
      return res.status(400).json({
        success: false,
        message: 'College must be approved before creating an admin',
      });
    }

    const idx = parseInt(contactPersonIndex, 10);
    const contactPerson = college.contact_persons?.[idx];
    if (!contactPerson) {
      return res.status(400).json({ success: false, message: 'Invalid contact person selected' });
    }

    // Check duplicate admin for this college
    const existing = await CollegeAdmin.findOne({ collegeId: college._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An admin has already been created for this college',
      });
    }

    // Generate secure credentials
    const prefix = college.code ? college.code.toUpperCase().slice(0, 4) : 'CA';
    const uniquePart = crypto.randomBytes(3).toString('hex').toUpperCase();
    const userId = `${prefix}${Date.now().toString(36).toUpperCase().slice(-4)}${uniquePart}`;
    const plainPassword =
      crypto.randomBytes(6).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) +
      Math.floor(10 + Math.random() * 90) +
      '!';
    const hashedPassword = await bcrypt.hash(plainPassword, 12);

    const adminName = [contactPerson.prefix, contactPerson.first_name, contactPerson.last_name]
      .filter(Boolean)
      .join(' ');

    await CollegeAdmin.create({
      name: adminName,
      email: contactPerson.email,
      generatedUserId: userId,
      generatedPassword: hashedPassword,
      collegeId: college._id,
    });

    college.logs.push({
      action: 'ADMIN_CREATED',
      message: `Admin account created for ${adminName} (${contactPerson.email}) — UserID: ${userId}`,
      performedBy: req.admin.name,
      timestamp: new Date(),
    });
    await college.save();

    res.status(201).json({
      success: true,
      message: 'College admin created successfully. Save these credentials — shown only once!',
      credentials: {
        userId,
        password: plainPassword,
        name: adminName,
        email: contactPerson.email,
        collegeName: college.name,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
