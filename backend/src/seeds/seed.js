import mongoose from 'mongoose';
import { env, validateEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { Club } from '../models/Club.js';
import { Category } from '../models/Category.js';
import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { ProgrammeOffering } from '../models/ProgrammeOffering.js';
import { Proposal } from '../models/Proposal.js';
import { Negotiation } from '../models/Negotiation.js';
import { ApprovalRecord } from '../models/ApprovalRecord.js';
import { Session } from '../models/Session.js';
import { Attendance } from '../models/Attendance.js';
import { Feedback } from '../models/Feedback.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';

export async function seedDatabase() {
  try {
    await ProgrammeOffering.collection.dropIndexes();
  } catch {
    // Collection may not exist yet
  }
  await ProgrammeOffering.syncIndexes();

  await Promise.all([
    User.deleteMany({}),
    School.deleteMany({}),
    Institution.deleteMany({}),
    Club.deleteMany({}),
    Category.deleteMany({}),
    ProgrammeRequest.deleteMany({}),
    ProgrammeOffering.deleteMany({}),
    Proposal.deleteMany({}),
    Negotiation.deleteMany({}),
    ApprovalRecord.deleteMany({}),
    Session.deleteMany({}),
    Attendance.deleteMany({}),
    Feedback.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  // 1. Categories
  await Category.insertMany([
    { name: 'AI & Digital Literacy', nameTa: 'செயற்கை நுண்ணறிவு மற்றும் டிஜிட்டல் கல்வி', description: 'AI awareness, coding basics, and safe digital skills' },
    { name: 'Science & STEM Experiments', nameTa: 'அறிவியல் மற்றும் STEM செயல்முறைகள்', description: 'Hands-on physics, chemistry, and robotics labs' },
    { name: 'Career & Higher Education Guidance', nameTa: 'தொழில் மற்றும் உயர்கல்வி வழிகாட்டுதல்', description: 'Counselling for Class 10-12 students' },
    { name: 'Environmental Sustainability', nameTa: 'சுற்றுச்சூழல் பாதுகாப்பு', description: 'Water conservation, waste management, and green campus' },
    { name: 'Mathematics Enrichment', nameTa: 'கணிதத் திறன் மேம்பாடு', description: 'Visual maths, problem-solving, and Olympiad prep' },
    { name: 'Communication & Life Skills', nameTa: 'தொடர்பு மற்றும் வாழ்க்கைத் திறன்கள்', description: 'Spoken English, Tamil debate, and leadership' },
  ]);

  // 2. Demo Users (Fictional)
  const demoPassword = 'Demo@Password123';

  const adminUser = await User.create({
    name: 'Aravind Krishnan (Demo Admin)',
    email: 'admin@schoolbridge.demo',
    password: demoPassword,
    role: 'platform_admin',
    designation: 'Platform Administrator (Fictional Demo)',
    verificationStatus: 'verified',
  });

  const oversightUser = await User.create({
    name: 'Dr. Kavitha Sundaram (Demo Oversight)',
    email: 'oversight@schoolbridge.demo',
    password: demoPassword,
    role: 'government_oversight',
    designation: 'District Programme Monitoring Officer (Fictional Demo)',
    verificationStatus: 'verified',
  });

  const schoolUsers = await Promise.all([
    User.create({ name: 'Selvamani R. (Demo)', email: 'school1@schoolbridge.demo', password: demoPassword, role: 'school_management', designation: 'Headmaster (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Meenakshi P. (Demo)', email: 'school2@schoolbridge.demo', password: demoPassword, role: 'school_management', designation: 'Academic Coordinator (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Muruganandam S. (Demo)', email: 'school3@schoolbridge.demo', password: demoPassword, role: 'school_management', designation: 'Headmistress (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Lakshmi Narayanan (Demo)', email: 'school4@schoolbridge.demo', password: demoPassword, role: 'school_management', designation: 'PG Assistant (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Anitha Devi (Demo)', email: 'school5@schoolbridge.demo', password: demoPassword, role: 'school_management', designation: 'School Coordinator (Fictional)', verificationStatus: 'verified' }),
  ]);

  const collegeUsers = await Promise.all([
    User.create({ name: 'Prof. Karthik V. (Demo)', email: 'college1@schoolbridge.demo', password: demoPassword, role: 'college_management', designation: 'NSS & Outreach Faculty Coordinator (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Dr. Revathi M. (Demo)', email: 'college2@schoolbridge.demo', password: demoPassword, role: 'college_management', designation: 'Science Club Advisor (Fictional)', verificationStatus: 'verified' }),
    User.create({ name: 'Prof. Senthil Kumar (Demo)', email: 'college3@schoolbridge.demo', password: demoPassword, role: 'college_management', designation: 'Community Engagement Lead (Fictional)', verificationStatus: 'verified' }),
  ]);

  // 3. Five Fictional Coimbatore Government Schools
  const schools = await Promise.all([
    School.create({
      name: 'Kovai Model Govt Higher Secondary School (Fictional Demo)',
      nameTa: 'கோவை மாதிரி அரசு மேல்நிலைப் பள்ளி (மாதிரி)',
      udiseCode: '33120100101',
      category: 'Higher Secondary',
      address: '14 Avinashi Road, Peelamedu, Coimbatore',
      district: 'Coimbatore',
      blockOrZone: 'Coimbatore East',
      location: { area: 'Peelamedu', pincode: '641004' },
      authorisedRepresentatives: [{ name: 'Selvamani R.', designation: 'Headmaster', officialEmail: 'school1@schoolbridge.demo' }],
      contactInfo: { officialEmail: 'school1@schoolbridge.demo' },
      availableFacilities: ['Projector', 'Computer Lab', 'Assembly Hall'],
      studentStrength: 680,
      verificationStatus: 'verified',
      managedBy: schoolUsers[0]._id,
    }),
    School.create({
      name: 'RS Puram Govt High School (Fictional Demo)',
      nameTa: 'ஆர்.எஸ். புரம் அரசு உயர்நிலைப் பள்ளி (மாதிரி)',
      udiseCode: '33120100202',
      category: 'High School',
      address: '45 DB Road, RS Puram, Coimbatore',
      district: 'Coimbatore',
      blockOrZone: 'Coimbatore West',
      location: { area: 'RS Puram', pincode: '641002' },
      authorisedRepresentatives: [{ name: 'Meenakshi P.', designation: 'Academic Coordinator', officialEmail: 'school2@schoolbridge.demo' }],
      contactInfo: { officialEmail: 'school2@schoolbridge.demo' },
      availableFacilities: ['Smart Classroom', 'Science Lab'],
      studentStrength: 450,
      verificationStatus: 'verified',
      managedBy: schoolUsers[1]._id,
    }),
    School.create({
      name: 'Pollachi Road Govt Middle School (Fictional Demo)',
      nameTa: 'பொள்ளாச்சி சாலை அரசு நடுநிலைப் பள்ளி (மாதிரி)',
      udiseCode: '33120100303',
      category: 'Middle',
      address: '22 Sundarapuram Main Road, Coimbatore',
      district: 'Coimbatore',
      blockOrZone: 'Coimbatore South',
      location: { area: 'Sundarapuram', pincode: '641024' },
      authorisedRepresentatives: [{ name: 'Muruganandam S.', designation: 'Headmaster', officialEmail: 'school3@schoolbridge.demo' }],
      contactInfo: { officialEmail: 'school3@schoolbridge.demo' },
      availableFacilities: ['Classroom', 'Library'],
      studentStrength: 310,
      verificationStatus: 'verified',
      managedBy: schoolUsers[2]._id,
    }),
    School.create({
      name: 'Singanallur Govt Higher Secondary School (Fictional Demo)',
      nameTa: 'சிங்காநல்லூர் அரசு மேல்நிலைப் பள்ளி (மாதிரி)',
      udiseCode: '33120100404',
      category: 'Higher Secondary',
      address: '88 Trichy Road, Singanallur, Coimbatore',
      district: 'Coimbatore',
      blockOrZone: 'Coimbatore East',
      location: { area: 'Singanallur', pincode: '641005' },
      authorisedRepresentatives: [{ name: 'Lakshmi Narayanan', designation: 'PG Assistant', officialEmail: 'school4@schoolbridge.demo' }],
      contactInfo: { officialEmail: 'school4@schoolbridge.demo' },
      availableFacilities: ['Auditorium', 'Projector', 'Computer Lab'],
      studentStrength: 740,
      verificationStatus: 'verified',
      managedBy: schoolUsers[3]._id,
    }),
    School.create({
      name: 'Thudiyalur Govt Model School (Fictional Demo)',
      nameTa: 'துடியலூர் அரசு மாதிரிப் பள்ளி (மாதிரி)',
      udiseCode: '33120100505',
      category: 'Model School',
      address: '10 Mettupalayam Road, Thudiyalur, Coimbatore',
      district: 'Coimbatore',
      blockOrZone: 'Coimbatore North',
      location: { area: 'Thudiyalur', pincode: '641034' },
      authorisedRepresentatives: [{ name: 'Anitha Devi', designation: 'School Coordinator', officialEmail: 'school5@schoolbridge.demo' }],
      contactInfo: { officialEmail: 'school5@schoolbridge.demo' },
      availableFacilities: ['Smart Classroom', 'Playground', 'Projector'],
      studentStrength: 520,
      verificationStatus: 'pending',
      managedBy: schoolUsers[4]._id,
    }),
  ]);

  await Promise.all(
    schools.map((s, idx) =>
      User.findByIdAndUpdate(schoolUsers[idx]._id, { organisationId: s._id, organisationModel: 'School' })
    )
  );

  // 4. Three Fictional Colleges
  const institutions = await Promise.all([
    Institution.create({
      name: 'Bharathi Institute of Technology, Coimbatore (Fictional Demo)',
      nameTa: 'பாரதி தொழில்நுட்பக் கல்லூரி, கோவை (மாதிரி)',
      institutionType: 'Engineering College',
      aisheCode: 'C-33001-DEMO',
      address: 'Avinashi Road, Neelambur, Coimbatore',
      district: 'Coimbatore',
      location: { area: 'Neelambur', pincode: '641062' },
      facultyCoordinator: { name: 'Prof. Karthik V.', department: 'CSE & NSS', officialEmail: 'college1@schoolbridge.demo' },
      expertiseCategories: ['AI & Digital Literacy', 'Robotics', 'Career Guidance'],
      volunteerCapacity: 45,
      serviceAreas: ['Coimbatore East', 'Coimbatore North', 'Peelamedu'],
      previousProgrammesCount: 6,
      verificationStatus: 'verified',
      managedBy: collegeUsers[0]._id,
    }),
    Institution.create({
      name: 'Nilgiri Arts & Science College (Fictional Demo)',
      nameTa: 'நீலகிரி கலை மற்றும் அறிவியல் கல்லூரி (மாதிரி)',
      institutionType: 'Arts & Science College',
      aisheCode: 'C-33002-DEMO',
      address: 'Race Course Road, Coimbatore',
      district: 'Coimbatore',
      location: { area: 'Race Course', pincode: '641018' },
      facultyCoordinator: { name: 'Dr. Revathi M.', department: 'Physics & Outreach', officialEmail: 'college2@schoolbridge.demo' },
      expertiseCategories: ['Science & STEM Experiments', 'Mathematics Enrichment', 'Environmental Sustainability'],
      volunteerCapacity: 35,
      serviceAreas: ['RS Puram', 'Coimbatore West', 'Coimbatore South'],
      previousProgrammesCount: 4,
      verificationStatus: 'verified',
      managedBy: collegeUsers[1]._id,
    }),
    Institution.create({
      name: 'Kovai Polytechnic College (Fictional Demo)',
      nameTa: 'கோவை பாலிடெக்னிக் கல்லூரி (மாதிரி)',
      institutionType: 'Polytechnic',
      aisheCode: 'C-33003-DEMO',
      address: 'Pollachi Main Road, Eachanari, Coimbatore',
      district: 'Coimbatore',
      location: { area: 'Eachanari', pincode: '641021' },
      facultyCoordinator: { name: 'Prof. Senthil Kumar', department: 'Mechanical & Electrical', officialEmail: 'college3@schoolbridge.demo' },
      expertiseCategories: ['Science & STEM Experiments', 'Communication & Life Skills'],
      volunteerCapacity: 25,
      serviceAreas: ['Sundarapuram', 'Coimbatore South'],
      previousProgrammesCount: 2,
      verificationStatus: 'verified',
      managedBy: collegeUsers[2]._id,
    }),
  ]);

  await Promise.all(
    institutions.map((inst, idx) =>
      User.findByIdAndUpdate(collegeUsers[idx]._id, { organisationId: inst._id, organisationModel: 'Institution' })
    )
  );

  // 5. Five Fictional Clubs
  const clubs = await Promise.all([
    Club.create({
      institutionId: institutions[0]._id,
      name: 'AI & Coding Outreach Club',
      nameTa: 'செயற்கை நுண்ணறிவு மற்றும் நிரலாக்க மன்றம்',
      description: 'Conducts hands-on AI awareness and foundational coding workshops for government school students.',
      expertiseCategories: ['AI & Digital Literacy'],
      volunteerCapacity: 20,
      studentLeadName: 'Pranav S.',
      facultyAdvisorName: 'Prof. Karthik V.',
      createdBy: collegeUsers[0]._id,
    }),
    Club.create({
      institutionId: institutions[0]._id,
      name: 'NSS Technical Unit',
      nameTa: 'நாட்டு நலப்பணித் திட்ட தொழில்நுட்பப் பிரிவு',
      description: 'Supports career counselling and digital safety awareness sessions.',
      expertiseCategories: ['Career & Higher Education Guidance', 'AI & Digital Literacy'],
      volunteerCapacity: 25,
      studentLeadName: 'Divya Bharathi K.',
      facultyAdvisorName: 'Prof. Karthik V.',
      createdBy: collegeUsers[0]._id,
    }),
    Club.create({
      institutionId: institutions[1]._id,
      name: 'Curie Science Explorers Club',
      nameTa: 'கியூரி அறிவியல் ஆய்வு மன்றம்',
      description: 'Low-cost physics and chemistry demonstrations using everyday materials.',
      expertiseCategories: ['Science & STEM Experiments'],
      volunteerCapacity: 18,
      studentLeadName: 'Harish R.',
      facultyAdvisorName: 'Dr. Revathi M.',
      createdBy: collegeUsers[1]._id,
    }),
    Club.create({
      institutionId: institutions[1]._id,
      name: 'Eco-Green Campus Society',
      nameTa: 'பசுமை வளாகச் சங்கம்',
      description: 'Water conservation, composting, and school garden awareness programmes.',
      expertiseCategories: ['Environmental Sustainability'],
      volunteerCapacity: 15,
      studentLeadName: 'Nandhini M.',
      facultyAdvisorName: 'Dr. Revathi M.',
      createdBy: collegeUsers[1]._id,
    }),
    Club.create({
      institutionId: institutions[2]._id,
      name: 'Makers & Electronics Guild',
      nameTa: 'மின்னணு மற்றும் உருவாக்குநர் மன்றம்',
      description: 'Basic electronics, solar lamp assembly, and practical STEM kits.',
      expertiseCategories: ['Science & STEM Experiments'],
      volunteerCapacity: 14,
      studentLeadName: 'Vignesh T.',
      facultyAdvisorName: 'Prof. Senthil Kumar',
      createdBy: collegeUsers[2]._id,
    }),
  ]);

  // 6. Programme Requests (diverse workflow states)
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 86400000);
  const twoWeeks = new Date(now.getTime() + 14 * 86400000);
  const threeWeeks = new Date(now.getTime() + 21 * 86400000);

  const requests = await Promise.all([
    ProgrammeRequest.create({
      schoolId: schools[0]._id,
      createdBy: schoolUsers[0]._id,
      title: 'Practical AI & Digital Safety Workshop for Class 11',
      titleTa: '11-ஆம் வகுப்பு மாணவர்களுக்கான செயற்கை நுண்ணறிவு மற்றும் டிஜிட்டல் பாதுகாப்புப் பயிற்சி',
      category: 'AI & Digital Literacy',
      description: 'An interactive 3-hour session introducing generative AI concepts, responsible internet usage, and career paths in technology.',
      learningObjectives: ['Understand how AI works in daily life', 'Identify online misinformation', 'Explore STEM careers'],
      targetClasses: 'Class 11',
      expectedStudentCount: 80,
      durationHours: 3,
      preferredDateRange: { startDate: nextWeek, endDate: threeWeeks },
      languagePreference: ['Tamil', 'English'],
      equipmentRequirements: ['Laptops for demo', 'Printed worksheets'],
      availableFacilities: ['Projector', 'Computer Lab', 'Assembly Hall'],
      district: 'Coimbatore',
      status: 'open',
    }),
    ProgrammeRequest.create({
      schoolId: schools[1]._id,
      createdBy: schoolUsers[1]._id,
      title: 'Hands-on Optics & Electricity Lab for Class 9',
      titleTa: '9-ஆம் வகுப்பு ஒளியியல் மற்றும் மின்சாரம் செயல்முறைப் பயிற்சி',
      category: 'Science & STEM Experiments',
      description: 'Practical demonstration of lenses, circuits, and simple sensors aligned with Samacheer Kalvi syllabus.',
      learningObjectives: ['Verify laws of reflection', 'Build simple series and parallel circuits'],
      targetClasses: 'Class 9',
      expectedStudentCount: 60,
      durationHours: 2.5,
      preferredDateRange: { startDate: nextWeek, endDate: twoWeeks },
      languagePreference: ['Tamil'],
      equipmentRequirements: ['Science demo kits'],
      availableFacilities: ['Smart Classroom', 'Science Lab'],
      district: 'Coimbatore',
      status: 'negotiating',
    }),
    ProgrammeRequest.create({
      schoolId: schools[3]._id,
      createdBy: schoolUsers[3]._id,
      title: 'Higher Education & Scholarship Guidance Camp',
      titleTa: 'உயர்கல்வி மற்றும் கல்வி உதவித்தொகை வழிகாட்டுதல் முகாம்',
      category: 'Career & Higher Education Guidance',
      description: 'Orientation for Class 12 students on engineering, arts, polytechnic admissions and Tamil Nadu scholarship schemes.',
      learningObjectives: ['Awareness of college admission timelines', 'Scholarship application readiness'],
      targetClasses: 'Class 12',
      expectedStudentCount: 120,
      durationHours: 2,
      preferredDateRange: { startDate: new Date(now.getTime() - 10 * 86400000), endDate: new Date(now.getTime() - 3 * 86400000) },
      languagePreference: ['Tamil', 'English'],
      availableFacilities: ['Auditorium', 'Projector'],
      district: 'Coimbatore',
      status: 'completed',
    }),
  ]);

  // 7. Programme Offerings
  await Promise.all([
    ProgrammeOffering.create({
      institutionId: institutions[0]._id,
      clubId: clubs[0]._id,
      createdBy: collegeUsers[0]._id,
      title: 'Foundations of AI & Responsible Computing',
      titleTa: 'செயற்கை நுண்ணறிவு அடிப்படைகள்',
      category: 'AI & Digital Literacy',
      description: 'Bilingual interactive workshop using visual tools to demystify machine learning for Classes 8-12.',
      expertise: ['AI', 'Python', 'Digital Safety'],
      learningObjectives: ['Train a simple image classifier', 'Understand ethical AI'],
      targetClasses: 'Classes 8-12',
      teamCapacity: 8,
      durationHours: 3,
      requiredResources: ['Projector', 'Power backup'],
      preferredDates: [nextWeek, twoWeeks],
      language: ['Tamil', 'English'],
      serviceLocation: 'Coimbatore',
      status: 'active',
    }),
    ProgrammeOffering.create({
      institutionId: institutions[1]._id,
      clubId: clubs[2]._id,
      createdBy: collegeUsers[1]._id,
      title: 'Everyday Science Magic & Concept Lab',
      titleTa: 'அன்றாட அறிவியல் செயல்முறை ஆய்வகம்',
      category: 'Science & STEM Experiments',
      description: '15 live science experiments designed for middle and high school students using safe household materials.',
      expertise: ['Physics', 'Chemistry', 'STEM'],
      learningObjectives: ['Observe scientific principles firsthand', 'Encourage inquiry-based learning'],
      targetClasses: 'Classes 6-10',
      teamCapacity: 6,
      durationHours: 2,
      requiredResources: ['2 tables', 'Water access'],
      preferredDates: [nextWeek, threeWeeks],
      language: ['Tamil'],
      serviceLocation: 'Coimbatore',
      status: 'active',
    }),
  ]);

  // 8. Active Proposal + Negotiation + Permission Record (for Request 2)
  const activeProposal = await Proposal.create({
    requestId: requests[1]._id,
    initiatedBy: 'college_to_request',
    schoolId: schools[1]._id,
    institutionId: institutions[1]._id,
    clubId: clubs[2]._id,
    submittedBy: collegeUsers[1]._id,
    programmeOutline: 'Interactive 2.5-hour optics and circuit building workshop with 6 student volunteers.',
    sessionStructure: '30m concept intro, 90m hands-on stations, 30m Q&A quiz',
    volunteerCapacity: 6,
    expectedStudentCount: 60,
    durationHours: 2.5,
    resourcesRequired: ['3 power sockets', 'Science lab tables'],
    proposedDates: [nextWeek, twoWeeks],
    status: 'negotiating',
  });

  await Negotiation.create({
    proposalId: activeProposal._id,
    schoolId: schools[1]._id,
    institutionId: institutions[1]._id,
    currentTerms: {
      proposedDates: [twoWeeks],
      durationHours: 2.5,
      studentCapacity: 60,
      equipmentRequirements: ['Science lab tables', 'Extension cords'],
      venueRequirements: 'School Science Lab',
    },
    schoolConfirmed: true,
    collegeConfirmed: false,
    status: 'active',
    entries: [
      {
        actorId: collegeUsers[1]._id,
        actorRole: 'college_management',
        actionType: 'date_proposal',
        proposedDates: [nextWeek, twoWeeks],
        durationHours: 2.5,
        studentCapacity: 60,
        message: 'We can bring 6 volunteers and 10 circuit kits.',
      },
      {
        actorId: schoolUsers[1]._id,
        actorRole: 'school_management',
        actionType: 'counterproposal',
        proposedDates: [twoWeeks],
        durationHours: 2.5,
        studentCapacity: 60,
        venueRequirements: 'School Science Lab',
        message: 'Two weeks from today works best after quarterly exams.',
      },
    ],
  });

  await ApprovalRecord.create({
    proposalId: activeProposal._id,
    schoolId: schools[1]._id,
    institutionId: institutions[1]._id,
    permissionRequired: true,
    responsibleAuthority: 'District Educational Officer (DEO), Coimbatore',
    externalReferenceNumber: 'DEO-CBE-2026-0418',
    status: 'submitted_externally',
    remarks: 'Intimation letter submitted to DEO office.',
    history: [
      { status: 'pending_submission', updatedBy: collegeUsers[1]._id, note: 'Initialized' },
      { status: 'submitted_externally', updatedBy: schoolUsers[1]._id, note: 'Submitted external reference DEO-CBE-2026-0418' },
    ],
  });

  // 9. Completed Proposal + Session + Attendance + Feedback (for Request 3)
  const completedProposal = await Proposal.create({
    requestId: requests[2]._id,
    initiatedBy: 'college_to_request',
    schoolId: schools[3]._id,
    institutionId: institutions[0]._id,
    clubId: clubs[1]._id,
    submittedBy: collegeUsers[0]._id,
    programmeOutline: 'Comprehensive career guidance and scholarship awareness seminar.',
    sessionStructure: '45m stream overview, 45m scholarship portal walkthrough, 30m Q&A',
    volunteerCapacity: 8,
    expectedStudentCount: 120,
    durationHours: 2,
    resourcesRequired: ['Projector', 'Audio system'],
    proposedDates: [new Date(now.getTime() - 5 * 86400000)],
    status: 'accepted',
  });

  await Negotiation.create({
    proposalId: completedProposal._id,
    schoolId: schools[3]._id,
    institutionId: institutions[0]._id,
    currentTerms: {
      proposedDates: [new Date(now.getTime() - 5 * 86400000)],
      durationHours: 2,
      studentCapacity: 120,
      equipmentRequirements: ['Projector', 'Audio system'],
      venueRequirements: 'School Auditorium',
    },
    schoolConfirmed: true,
    collegeConfirmed: true,
    confirmedDate: new Date(now.getTime() - 5 * 86400000),
    status: 'mutually_confirmed',
  });

  await ApprovalRecord.create({
    proposalId: completedProposal._id,
    schoolId: schools[3]._id,
    institutionId: institutions[0]._id,
    permissionRequired: true,
    responsibleAuthority: 'Chief Educational Officer (CEO), Coimbatore',
    externalReferenceNumber: 'CEO-CBE-2026-0392',
    status: 'approved',
    remarks: 'Approved by school & district office.',
    history: [
      { status: 'approved', updatedBy: schoolUsers[3]._id, note: 'Verified approval letter on file.' },
    ],
  });

  const completedSession = await Session.create({
    proposalId: completedProposal._id,
    schoolId: schools[3]._id,
    institutionId: institutions[0]._id,
    clubId: clubs[1]._id,
    title: 'Higher Education & Scholarship Guidance Camp',
    scheduledDate: new Date(now.getTime() - 5 * 86400000),
    startTime: '10:00',
    endTime: '12:00',
    venue: 'School Auditorium',
    assignedVolunteers: [
      { name: 'Divya Bharathi K.', role: 'Student Lead', department: 'CSE' },
      { name: 'Arjun M.', role: 'Volunteer', department: 'ECE' },
    ],
    status: 'completed',
    completionReport: {
      summary: 'Conducted career counselling and Tamil Nadu scholarship awareness for 115 Class 12 students.',
      topicsCovered: 'Engineering, Arts & Science, Polytechnic, Pudhumai Penn & Tamil Pudhalvan schemes',
      outcomes: 'Students received printed checklists for college applications.',
      submittedBy: collegeUsers[0]._id,
      submittedAt: new Date(now.getTime() - 4 * 86400000),
    },
    schoolCompletionConfirmed: true,
    schoolCompletionConfirmedAt: new Date(now.getTime() - 4 * 86400000),
  });

  await Attendance.create({
    sessionId: completedSession._id,
    schoolId: schools[3]._id,
    institutionId: institutions[0]._id,
    approximateStudentCount: 115,
    classGroupsAttended: ['12-A', '12-B', '12-C'],
    volunteersPresentCount: 8,
    facultyPresentCount: 2,
    notes: 'High student engagement during Q&A.',
    recordedBy: schoolUsers[3]._id,
  });

  await Feedback.create({
    sessionId: completedSession._id,
    submittedBy: schoolUsers[3]._id,
    submittedByRole: 'school_management',
    rating: 5,
    effectivenessRating: 5,
    comments: 'Very clear bilingual presentation. Students benefited greatly from the scholarship checklist.',
    recommendations: 'Would appreciate a follow-up session before board exams.',
  });

  await Notification.create({
    userId: schoolUsers[1]._id,
    type: 'negotiation_update',
    title: 'Negotiation in Progress',
    message: 'Your counterproposal for Hands-on Optics & Electricity Lab is awaiting college confirmation.',
    relatedEntityType: 'Proposal',
    relatedEntityId: activeProposal._id,
  });

  await AuditLog.create({
    actorId: adminUser._id,
    actorRole: 'platform_admin',
    action: 'DATABASE_SEEDED',
    resourceType: 'System',
    details: { schools: schools.length, institutions: institutions.length, clubs: clubs.length },
  });

  return {
    schools: schools.length,
    institutions: institutions.length,
    clubs: clubs.length,
    requests: requests.length,
  };
}

if (process.argv[1]?.endsWith('seed.js')) {
  validateEnv();
  connectDB()
    .then(() => seedDatabase())
    .then((summary) => {
      console.log('Seed completed successfully:', summary);
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
