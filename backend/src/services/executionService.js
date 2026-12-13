import { Session } from '../models/Session.js';
import { Attendance } from '../models/Attendance.js';
import { Feedback } from '../models/Feedback.js';
import { ProgrammeRequest } from '../models/ProgrammeRequest.js';
import { Proposal } from '../models/Proposal.js';
import { School } from '../models/School.js';
import { Institution } from '../models/Institution.js';
import { AppError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

async function verifySessionParticipant(user, session) {
  if (user.role === 'platform_admin') return;
  if (user.role === 'school_management') {
    const school = await School.findOne({ managedBy: user._id });
    const sessionSchoolId = (session.schoolId?._id || session.schoolId)?.toString();
    if (school && sessionSchoolId === school._id.toString()) return;
  }
  if (user.role === 'college_management') {
    const inst = await Institution.findOne({ managedBy: user._id });
    const sessionInstId = (session.institutionId?._id || session.institutionId)?.toString();
    if (inst && sessionInstId === inst._id.toString()) return;
  }
  throw new AppError('Not authorised for this session', 403, 'FORBIDDEN');
}

export async function recordAttendance(user, sessionId, data) {
  const session = await Session.findById(sessionId);
  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  await verifySessionParticipant(user, session);

  const attendance = await Attendance.findOneAndUpdate(
    { sessionId: session._id },
    {
      sessionId: session._id,
      schoolId: session.schoolId,
      institutionId: session.institutionId,
      approximateStudentCount: data.approximateStudentCount,
      classGroupsAttended: data.classGroupsAttended || [],
      volunteersPresentCount: data.volunteersPresentCount,
      facultyPresentCount: data.facultyPresentCount ?? 1,
      notes: data.notes || '',
      recordedBy: user._id,
    },
    { upsert: true, new: true, runValidators: true }
  );

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'ATTENDANCE_RECORDED',
    resourceType: 'Attendance',
    resourceId: attendance._id,
    details: { sessionId: session._id, approximateStudentCount: data.approximateStudentCount },
  });

  return attendance;
}

export async function submitCompletionReport(user, sessionId, data) {
  const session = await Session.findById(sessionId);
  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  await verifySessionParticipant(user, session);

  session.completionReport = {
    summary: data.summary,
    topicsCovered: data.topicsCovered || '',
    outcomes: data.outcomes || '',
    submittedBy: user._id,
    submittedAt: new Date(),
  };
  session.status = 'completed';
  await session.save();

  const proposal = await Proposal.findById(session.proposalId);
  if (proposal?.requestId) {
    await ProgrammeRequest.findByIdAndUpdate(proposal.requestId, { status: 'completed' });
  }

  const school = await School.findById(session.schoolId);
  if (school) {
    await createNotification({
      userId: school.managedBy,
      type: 'session_completed',
      title: 'Session Completion Report Submitted',
      message: `Completion report submitted for "${session.title}". Please confirm completion.`,
      relatedEntityType: 'Session',
      relatedEntityId: session._id,
    });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'COMPLETION_REPORT_SUBMITTED',
    resourceType: 'Session',
    resourceId: session._id,
  });

  return session;
}

export async function confirmSchoolCompletion(user, sessionId) {
  const session = await Session.findById(sessionId);
  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  const school = await School.findOne({ managedBy: user._id });
  if (!school || session.schoolId.toString() !== school._id.toString()) {
    throw new AppError('Only the participating school management can confirm completion', 403, 'FORBIDDEN');
  }

  session.schoolCompletionConfirmed = true;
  session.schoolCompletionConfirmedAt = new Date();
  session.status = 'completed';
  await session.save();

  await Institution.findByIdAndUpdate(session.institutionId, {
    $inc: { previousProgrammesCount: 1 },
  });

  const proposal = await Proposal.findById(session.proposalId);
  if (proposal?.requestId) {
    await ProgrammeRequest.findByIdAndUpdate(proposal.requestId, { status: 'completed' });
  }

  await logAudit({
    actorId: user._id,
    actorRole: user.role,
    action: 'SCHOOL_COMPLETION_CONFIRMED',
    resourceType: 'Session',
    resourceId: session._id,
  });

  return session;
}

export async function submitFeedback(user, sessionId, data) {
  const session = await Session.findById(sessionId);
  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  await verifySessionParticipant(user, session);

  if (!['school_management', 'college_management'].includes(user.role)) {
    throw new AppError('Only participating school or college can submit feedback', 403, 'FORBIDDEN');
  }

  const feedback = await Feedback.findOneAndUpdate(
    { sessionId: session._id, submittedByRole: user.role },
    {
      sessionId: session._id,
      submittedBy: user._id,
      submittedByRole: user.role,
      rating: data.rating,
      effectivenessRating: data.effectivenessRating ?? data.rating,
      comments: data.comments,
      recommendations: data.recommendations || '',
    },
    { upsert: true, new: true, runValidators: true }
  );

  return feedback;
}

export async function getSessionExecutionDetails(user, sessionId) {
  const session = await Session.findById(sessionId)
    .populate('schoolId', 'name nameTa district')
    .populate('institutionId', 'name nameTa district');
  if (!session) throw new AppError('Session not found', 404, 'NOT_FOUND');

  if (!['platform_admin', 'government_oversight'].includes(user.role)) {
    await verifySessionParticipant(user, session);
  }

  const [attendance, feedbacks] = await Promise.all([
    Attendance.findOne({ sessionId: session._id }),
    Feedback.find({ sessionId: session._id }).populate('submittedBy', 'name role'),
  ]);

  return { session, attendance, feedbacks };
}
