const { sequelize, Profile, AlumniProfile, User } = require('./models');

(async () => {
  try {
    await sequelize.authenticate();
    
    const profiles = await Profile.count();
    const alumni = await AlumniProfile.count();
    const users = await User.count();
    
    console.log('\n📊 Database Summary:');
    console.log('==================');
    console.log(`Total Users: ${users}`);
    console.log(`Total Profiles: ${profiles}`);
    console.log(`Total Alumni Profiles: ${alumni}`);
    
    const alumniList = await AlumniProfile.findAll({
      include: [{
        model: User,
        attributes: ['id', 'name', 'email']
      }]
    });
    
    console.log('\n👥 Alumni Details:');
    console.log('==================');
    alumniList.forEach(a => {
      console.log(`${a.User?.name}:`);
      console.log(`  - Industry: ${a.industry}`);
      console.log(`  - Specialization: ${a.specialization}`);
      console.log(`  - Experience: ${a.experience_years} years`);
      console.log(`  - Graduation Year: ${a.graduation_year}`);
      console.log(`  - Mentor Approved: ${a.is_mentor_approved ? 'Yes' : 'No'}`);
      console.log('');
    });
    
    const profilesList = await Profile.findAll({
      include: [{
        model: User,
        attributes: ['id', 'name', 'email', 'role']
      }],
      limit: 5
    });
    
    console.log('📋 Sample Profiles:');
    console.log('==================');
    profilesList.forEach(p => {
      console.log(`${p.User?.name} (${p.User?.role}):`);
      console.log(`  - Bio: ${p.bio || 'N/A'}`);
      console.log(`  - Company: ${p.company || 'N/A'}`);
      console.log(`  - Location: ${p.location || 'N/A'}`);
      console.log('');
    });
    
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
