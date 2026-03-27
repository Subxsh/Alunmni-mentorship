/**
 * Database Data Check Script
 * View all tables and their data counts
 */

const sequelize = require('../config/database');
const { User, Profile, AlumniProfile, MentorshipRequest, Session, Resource, Feedback } = require('../models');

const checkDatabase = async () => {
  try {
    console.log('\n📊 DATABASE DATA OVERVIEW\n');
    console.log('═════════════════════════════════════════\n');

    // Users count
    const userCount = await User.count();
    console.log(`👥 Total Users: ${userCount}`);

    // Profiles count
    const profileCount = await Profile.count();
    console.log(`📄 Total Profiles: ${profileCount}`);

    // Alumni Profiles count
    const alumniCount = await AlumniProfile.count();
    console.log(`🎓 Total Alumni Profiles: ${alumniCount}`);

    // Mentorship Requests count
    const requestCount = await MentorshipRequest.count();
    console.log(`📮 Total Mentorship Requests: ${requestCount}`);

    // Sessions count
    const sessionCount = await Session.count();
    console.log(`📅 Total Sessions: ${sessionCount}`);

    // Resources count
    const resourceCount = await Resource.count();
    console.log(`📁 Total Resources: ${resourceCount}`);

    // Feedback count
    const feedbackCount = await Feedback.count();
    console.log(`⭐ Total Feedback: ${feedbackCount}`);

    console.log('\n═════════════════════════════════════════\n');

    // Show sample users
    console.log('📋 SAMPLE USERS:\n');
    const users = await User.findAll({ limit: 5, attributes: ['id', 'name', 'email', 'role'] });
    users.forEach(user => {
      console.log(`  • ${user.name} (${user.email}) - ${user.role}`);
    });

    console.log('\n═════════════════════════════════════════\n');

    // Show mentorship requests
    console.log('🔗 MENTORSHIP REQUESTS:\n');
    const requests = await MentorshipRequest.findAll({
      limit: 5,
      attributes: ['id', 'status', 'created_at'],
      include: [
        { model: User, as: 'student', attributes: ['name', 'email'] },
        { model: User, as: 'alumni', attributes: ['name', 'email'] }
      ]
    });
    
    if (requests.length > 0) {
      requests.forEach(req => {
        console.log(`  • ${req.student.name} → ${req.alumni.name} [${req.status}]`);
      });
    } else {
      console.log('  No mentorship requests');
    }

    console.log('\n═════════════════════════════════════════\n');

    // Show sessions
    console.log('🎥 SCHEDULED SESSIONS:\n');
    const sessions = await Session.findAll({
      limit: 5,
      attributes: ['id', 'mode', 'status', 'session_date'],
      include: [
        { model: User, as: 'student', attributes: ['name'] },
        { model: User, as: 'alumni', attributes: ['name'] }
      ]
    });

    if (sessions.length > 0) {
      sessions.forEach(session => {
        console.log(`  • ${session.student.name} ↔ ${session.alumni.name} (${session.mode}) - ${session.status}`);
      });
    } else {
      console.log('  No sessions scheduled');
    }

    console.log('\n═════════════════════════════════════════\n');
    console.log('✅ Database check complete!\n');

  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

checkDatabase();
