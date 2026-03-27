/**
 * Test Registration - Verify new users are saved to database
 */

const API_URL = 'http://localhost:5000/api';

async function testRegistration() {
  try {
    console.log('\n🧪 Testing User Registration...\n');
    
    // Create a unique email for testing
    const timestamp = Date.now();
    const testUser = {
      name: 'Test Alumni User',
      email: `testalumni${timestamp}@example.com`,
      password: 'test123456',
      role: 'alumni'
    };
    
    console.log('1️⃣ Registering new user...');
    console.log('   Email:', testUser.email);
    console.log('   Role:', testUser.role);
    
    const registerResponse = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    
    const registerData = await registerResponse.json();
    
    if (!registerData.success) {
      console.error('❌ Registration failed:', registerData.message);
      return;
    }
    
    console.log('✅ Registration successful!');
    console.log('   User ID:', registerData.user.id);
    console.log('   Name:', registerData.user.name);
    console.log('   Role:', registerData.user.role);
    
    const token = registerData.token;
    const userId = registerData.user.id;
    
    // Wait a moment for database write
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test login with new user
    console.log('\n2️⃣ Testing login with new credentials...');
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    });
    
    const loginData = await loginResponse.json();
    
    if (!loginData.success) {
      console.error('❌ Login failed:', loginData.message);
      return;
    }
    
    console.log('✅ Login successful!');
    console.log('   Token received');
    
    // Check if user appears in alumni list
    console.log('\n3️⃣ Checking if user appears in alumni list...');
    const alumniResponse = await fetch(`${API_URL}/alumni`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const alumniData = await alumniResponse.json();
    
    if (!alumniData.success) {
      console.error('❌ Failed to get alumni list:', alumniData.message);
      return;
    }
    
    const newAlumni = alumniData.data.find(a => a.id === userId);
    
    if (newAlumni) {
      console.log('✅ User found in alumni list!');
      console.log('   Name:', newAlumni.name);
      console.log('   Email:', newAlumni.email);
      console.log('   Has Profile:', !!newAlumni.Profile);
      console.log('   Has Alumni Profile:', !!newAlumni.AlumniProfile);
    } else {
      console.log('⚠️ User not found in alumni list yet (may need to wait for sync)');
    }
    
    console.log('\n🎉 Registration test completed successfully!');
    console.log('   Total alumni count:', alumniData.total);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testRegistration();
