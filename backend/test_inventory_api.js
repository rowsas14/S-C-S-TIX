const axios = require('axios');

async function checkApi() {
  try {
    // We don't have a valid token here easily, but we can check if the server is up and endpoints exist
    const res = await axios.get('http://localhost:3000/api/inventory/summary/1').catch(e => e.response);
    console.log('Status:', res ? res.status : 'No response');
    if (res && res.status === 401) {
      console.log('API is alive (returned 401 as expected without token)');
    } else {
      console.log('Response:', res ? res.data : 'Error');
    }
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

checkApi();
