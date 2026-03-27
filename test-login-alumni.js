/**
 * LOGIN TEST - Get auth token to access protected routes
 */

const API_URL = 'http://localhost:5000/api';

async function loginAndGetAlumni() {
  try {
    console.log('\n🔐 Testing Login and Alumni Access...\n');
    
    // Login as student to get token
    console.log('1️⃣ Logging in as student...');
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'student1@alumni.com',
        password: 'student123'
      })
    });
    
    const loginData = await loginResponse.json();
    if (!loginData.success) {
      console.error('❌ Login failed:', loginData.message);
      return;
    }
    
    console.log('✅ Login successful!');
    console.log('   User:', loginData.user.name);
    console.log('   Role:', loginData.user.role);
    
    const token = loginData.token;
    
    // Get alumni list with token
    console.log('\n2️⃣ Fetching alumni list...');
    const alumniResponse = await fetch(`${API_URL}/alumni`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const alumniData = await alumniResponse.json();
    if (!alumniData.success) {
      console.error('❌ Failed to get alumni:', alumniData.message);
      return;
    }
    
    console.log('✅ Alumni data fetched successfully!\n');
    console.log('📊 Alumni List:');
    console.log('================');
    
    alumniData.data.forEach((alumni, index) => {
      console.log(`\n${index + 1}. ${alumni.name}`);
      console.log(`   Email: ${alumni.email}`);
      console.log(`   Company: ${alumni.Profile?.company || 'N/A'}`);
      console.log(`   Industry: ${alumni.AlumniProfile?.industry || 'N/A'}`);
      console.log(`   Specialization: ${alumni.AlumniProfile?.specialization || 'N/A'}`);
      console.log(`   Experience: ${alumni.AlumniProfile?.experience_years || 0} years`);
      console.log(`   Mentor Approved: ${alumni.AlumniProfile?.is_mentor_approved ? 'Yes ✅' : 'No ❌'}`);
    });
    
    console.log(`\n\n✅ Total Alumni: ${alumniData.data.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

loginAndGetAlumni();
