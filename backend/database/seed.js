/**
 * Database Seeding Script
 * Creates sample data for testing
 */

const bcrypt = require('bcryptjs');
const { User, Profile, AlumniProfile, MentorshipRequest, Session, Resource, Feedback } = require('../models');

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Clear existing data (for development only)
    await Feedback.destroy({ where: {} });
    await Resource.destroy({ where: {} });
    await Session.destroy({ where: {} });
    await MentorshipRequest.destroy({ where: {} });
    await AlumniProfile.destroy({ where: {} });
    await Profile.destroy({ where: {} });
    await User.destroy({ where: {} });

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@alumni.com',
      password: adminPassword,
      role: 'admin',
      is_verified: true
    });

    await Profile.create({
      user_id: admin.id,
      bio: 'System Administrator',
      company: 'Alumni Portal',
      designation: 'Admin',
      location: 'Global'
    });

    // Create student users
    const studentPassword = await bcrypt.hash('student123', 10);
    const students = [];
    for (let i = 1; i <= 5; i++) {
      const student = await User.create({
        name: `Student ${i}`,
        email: `student${i}@alumni.com`,
        password: studentPassword,
        role: 'student',
        is_verified: true
      });

      await Profile.create({
        user_id: student.id,
        bio: `I'm a student interested in ${['Web Development', 'Data Science', 'Cloud Computing', 'AI/ML', 'DevOps'][i - 1]}`,
        skills: ['JavaScript', 'React', 'Node.js'].slice(0, i),
        location: ['San Francisco', 'New York', 'London', 'Toronto', 'Sydney'][i - 1]
      });

      students.push(student);
    }

    // Create alumni users
    const alumniPassword = await bcrypt.hash('alumni123', 10);
    const alumni = [];
    const industries = ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Consulting'];
    const specializations = ['Full Stack Development', 'Data Analytics', 'Cloud Architecture', 'AI Engineering', 'Product Management'];

    for (let i = 1; i <= 5; i++) {
      const alumnus = await User.create({
        name: `Alumni ${i}`,
        email: `alumni${i}@alumni.com`,
        password: alumniPassword,
        role: 'alumni',
        is_verified: true
      });

      await Profile.create({
        user_id: alumnus.id,
        bio: `Senior ${specializations[i - 1]} professional with 8+ years of experience`,
        skills: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS'],
        company: ['Google', 'Meta', 'Microsoft', 'Amazon', 'Apple'][i - 1],
        designation: 'Senior Engineer',
        location: ['Mountain View', 'Menlo Park', 'Redmond', 'Seattle', 'Cupertino'][i - 1]
      });

      await AlumniProfile.create({
        user_id: alumnus.id,
        graduation_year: 2016 - i,
        industry: industries[i - 1],
        experience_years: 8 + i,
        specialization: specializations[i - 1],
        mentoring_capacity: 10,
        is_mentor_approved: true
      });

      alumni.push(alumnus);
    }

    console.log(`✓ Created ${students.length} students and ${alumni.length} alumni`);

    // Create mentorship requests
    const requests = [];
    for (let i = 0; i < students.length; i++) {
      for (let j = 0; j < 2; j++) {
        const selectedAlumnus = alumni[(i + j) % alumni.length];
        const request = await MentorshipRequest.create({
          student_id: students[i].id,
          alumni_id: selectedAlumnus.id,
          message: `I'm interested in learning ${specializations[(i + j) % specializations.length]} from your expertise.`,
          status: j === 0 ? 'accepted' : 'pending'
        });
        requests.push(request);
      }
    }

    console.log(`✓ Created ${requests.length} mentorship requests`);

    // Create sessions from accepted requests
    const sessions = [];
    for (const request of requests) {
      if (request.status === 'accepted') {
        const sessionDate = new Date();
        sessionDate.setDate(sessionDate.getDate() + Math.floor(Math.random() * 30) + 1);

        const session = await Session.create({
          request_id: request.id,
          student_id: request.student_id,
          alumni_id: request.alumni_id,
          session_date: sessionDate,
          duration_minutes: 60,
          mode: ['video', 'audio', 'chat'][Math.floor(Math.random() * 3)],
          status: 'scheduled',
          meeting_link: 'https://zoom.us/j/123456789',
          notes: 'Initial mentorship session to discuss goals and expectations'
        });
        sessions.push(session);
      }
    }

    console.log(`✓ Created ${sessions.length} sessions`);

    // Create sample resources
    for (const session of sessions.slice(0, 3)) {
      await Resource.create({
        session_id: session.id,
        uploaded_by: session.alumni_id,
        file_name: 'learning_guide.pdf',
        file_url: `/uploads/learning_guide_${session.id}.pdf`,
        file_type: 'application/pdf',
        file_size: 2048576,
        description: 'Comprehensive learning guide for the mentorship topic'
      });
    }

    console.log(`✓ Created resources`);

    // Create sample feedback
    for (const session of sessions.slice(0, 2)) {
      await Feedback.create({
        session_id: session.id,
        from_user_id: session.student_id,
        to_user_id: session.alumni_id,
        rating: 5,
        comments: 'Excellent mentor! Very knowledgeable and patient.',
        professionalism: 5,
        knowledge: 5,
        communication: 4,
        timeliness: 5
      });
    }

    console.log(`✓ Created feedback`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('---');
    console.log('Admin:');
    console.log('  Email: admin@alumni.com');
    console.log('  Password: admin123');
    console.log('\nStudent:');
    console.log('  Email: student1@alumni.com');
    console.log('  Password: student123');
    console.log('\nAlumni:');
    console.log('  Email: alumni1@alumni.com');
    console.log('  Password: alumni123');
    console.log('---\n');

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
