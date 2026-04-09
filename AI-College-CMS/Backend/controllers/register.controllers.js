const College = require('../models/college.models');

// ─── POST /register (PUBLIC) ──────────────────────────────────────────────────
exports.registerCollege = async (req, res) => {
  try {
    const data = req.body;

    // Map `codeType` to match enum: ['aishe', 'udise', 'aicte', 'ugc']
    let validCodeType = undefined;
    if (data.codeType) {
      const ct = data.codeType.toLowerCase();
      if (['aishe', 'udise', 'aicte', 'ugc'].includes(ct)) {
        validCodeType = ct;
      }
    }

    // Prepare a unique name since college.models.js strictly requires it to be unique
    const uniqueSuffix = Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);
    const uniqueName = data.collegeName.toLowerCase().split(" ")[0];

    const mappedAddress = (data.campuses || []).map(c => ({
      line: c.addressLine,
      city: c.city,
      state: c.state,
      pin_code: c.pincode,
      isMainCampus: c.campusName === 'Main Campus'
    }));

    const mappedContacts = (data.contactPersons || []).map(c => ({
      prefix: c.prefix ? c.prefix.toLowerCase() : undefined,
      first_name: c.firstName,
      last_name: c.lastName,
      email: c.email,
      phone_1: c.phones?.[0],
      phone_2: c.phones?.[1],
      landline_1: c.landlines?.[0],
      landline_2: c.landlines?.[1],
      gender: c.gender ? c.gender.toLowerCase() : undefined
    }));

    // Find first campus with coordinates to act as the main location point
    const mapWithLats = (data.campuses || []).find(c => c.latitude && c.longitude);
    const mappedLocation = mapWithLats ? {
      type: 'Point',
      coordinates: [parseFloat(mapWithLats.longitude), parseFloat(mapWithLats.latitude)]
    } : undefined;

    const newCollegeData = {
      name: data.collegeName,
      uniqueName: uniqueName,
      category: data.category,
      college_code: validCodeType,
      code: data.code,
      affiliatedTo: data.affiliatedTo,
      accreditation: {
        naac_grade: data.naacGrade || 'Not Accredited',
        nirf_ranking: data.nirfRanking
      },
      college_domain: data.domain || data.websites?.[0],
      established_year: data.establishedYear,
      phone_1: data.phones?.[0],
      phone_2: data.phones?.[1],
      landline_1: data.landlines?.[0],
      landline_2: data.landlines?.[1],
      address: mappedAddress,
      location: mappedLocation,
      contact_persons: mappedContacts,
      status: 'pending',
      logo: data.logo || undefined,
      background_image: data.background_image || undefined
    };

    const college = await College.create(newCollegeData);

    res.status(201).json({
      success: true,
      message: 'College registered successfully',
      data: college
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
