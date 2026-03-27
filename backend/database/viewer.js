/**
 * Interactive Database Viewer
 * Run: node database/viewer.js [table-name]
 */

const { User, Profile, AlumniProfile, MentorshipRequest, Session, Resource, Feedback } = require('../models');

const args = process.argv.slice(2);
const table = args[0] || 'users';

const viewers = {
  users: async () => {
    console.log('\n📋 ALL USERS:\n');
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role', 'is_verified', 'created_at'] });
    console.table(users.map(u => ({
      ID: u.id,
      Name: u.name,
      Email: u.email,
      Role: u.role,
      Verified: u.is_verified ? '✓' : '✗',
      'Created': new Date(u.created_at).toLocaleDateString()
    })));
  },

  alumni: async () => {
    console.log('\n🎓 ALL ALUMNI:\n');
    const alumni = await AlumniProfile.findAll({
      include: { model: User, attributes: ['name', 'email'] }
    });
    console.table(alumni.map(a => ({
      ID: a.id,
      Name: a.user ? a.user.name : 'N/A',
      Email: a.user ? a.user.email : 'N/A',
      'Grad Year': a.graduation_year,
      Industry: a.industry,
      'Years Exp': a.experience_years,
      Mentees: a.mentoring_capacity
    })));
  },

  requests: async () => {
    console.log('\n📮 ALL MENTORSHIP REQUESTS:\n');
    const requests = await MentorshipRequest.findAll({
      include: [
        { model: User, as: 'student', attributes: ['name'] },
        { model: User, as: 'alumni', attributes: ['name'] }
      ]
    });
    console.table(requests.map(r => ({
      ID: r.id,
      Student: r.student ? r.student.name : 'N/A',
      Alumni: r.alumni ? r.alumni.name : 'N/A',
      Status: r.status,
      'Requested': new Date(r.requested_at).toLocaleDateString()
    })));
  },

  sessions: async () => {
    console.log('\n🎥 ALL SESSIONS:\n');
    const sessions = await Session.findAll({
      include: [
        { model: User, as: 'student', attributes: ['name'] },
        { model: User, as: 'alumni', attributes: ['name'] }
      ]
    });
    console.table(sessions.map(s => ({
      ID: s.id,
      Student: s.student ? s.student.name : 'N/A',
      Alumni: s.alumni ? s.alumni.name : 'N/A',
      Mode: s.mode,
      Status: s.status,
      'Date': new Date(s.session_date).toLocaleDateString(),
      Duration: s.duration_minutes + 'min'
    })));
  },

  feedback: async () => {
    console.log('\n⭐ ALL FEEDBACK:\n');
    const feedback = await Feedback.findAll({
      include: [
        { model: User, as: 'fromUser', attributes: ['name'] },
        { model: User, as: 'toUser', attributes: ['name'] }
      ]
    });
    console.table(feedback.map(f => ({
      ID: f.id,
      From: f.fromUser ? f.fromUser.name : 'N/A',
      To: f.toUser ? f.toUser.name : 'N/A',
      Rating: f.rating + '⭐',
      'Knowledge': f.knowledge || '-',
      'Communication': f.communication || '-',
      'Created': new Date(f.created_at).toLocaleDateString()
    })));
  },

  help: async () => {
    console.log('\n📚 DATABASE VIEWER HELP:\n');
    console.log('Usage: node database/viewer.js [table-name]\n');
    console.log('Available tables:');
    console.log('  • users      - Show all users');
    console.log('  • alumni     - Show all alumni profiles');
    console.log('  • requests   - Show all mentorship requests');
    console.log('  • sessions   - Show all scheduled sessions');
    console.log('  • feedback   - Show all feedback');
    console.log('\nExamples:');
    console.log('  node database/viewer.js users');
    console.log('  node database/viewer.js alumni');
    console.log('  node database/viewer.js sessions\n');
  }
};

const run = async () => {
  try {
    if (viewers[table]) {
      await viewers[table]();
    } else {
      console.log(`❌ Unknown table: ${table}\n`);
      await viewers.help();
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

run();
