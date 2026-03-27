// Quick test to verify frontend-backend connection
const API_URL = 'http://localhost:5000';

async function testConnection() {
  try {
    console.log('Testing backend connection...');
    
    // Test health endpoint
    const healthResponse = await fetch(`${API_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    
    // Test API endpoint
    const apiResponse = await fetch(`${API_URL}/api/alumni`);
    const apiData = await apiResponse.json();
    console.log('✅ API check:', apiData);
    
    console.log('\n🎉 Frontend-Backend connection is working!');
    console.log(`Frontend: http://localhost:5173`);
    console.log(`Backend: http://localhost:5000`);
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();
