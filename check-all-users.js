/**
 * Check all users in database
 */

const { User, Profile, AlumniProfile } = require('./backend/models');

(async () => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'created_at'],
      order: [['id', 'DESC']],
      limit: 10
    });
    
    console.log('\n📋 Latest 10 Users in Database:');
    console.log('================================\n');
    
    users.forEach(u => {
      const date = new Date(u.created_at).toLocaleString();
      console.log(`ID: ${u.id} | ${u.name} | ${u.email}`);
      console.log(`   Role: ${u.role} | Created: ${date}\n`);
    });
    
    const counts = await Promise.all([
      User.count({ where: { role: 'student' } }),
      User.count({ where: { role: 'alumni' } }),
      User.count({ where: { role: 'admin' } })
    ]);
    
    console.log('📊 User Statistics:');
    console.log('==================');
    console.log(`Students: ${counts[0]}`);
    console.log(`Alumni: ${counts[1]}`);
    console.log(`Admins: ${counts[2]}`);
    console.log(`Total: ${counts[0] + counts[1] + counts[2]}\n`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
