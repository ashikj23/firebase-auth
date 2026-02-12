const admin = require('firebase-admin');
const fs = require('fs');
const https = require('https');

// 1. Initialize using your JSON key
const serviceAccount = JSON.parse(fs.readFileSync('./firebase-service-account.json', 'utf8'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

// 2. Your Firebase Web API Key (Found in Firebase Console > Project Settings)
const WEB_API_KEY = 'AIzaSyDFV4yJIcEPYLDPrI5psNSMmX-9JkyZULQ'; 

async function getTokens() {
  const uid = 'test-user-123';
  const email = 'test@example.com';

  try {
    // Ensure user exists
    try {
      await admin.auth().getUser(uid);
    } catch {
      await admin.auth().createUser({ uid, email });
    }

    // Generate Custom Token
    const customToken = await admin.auth().createCustomToken(uid);

    // Exchange for ID Token (This is what NestJS needs)
    const postData = JSON.stringify({ token: customToken, returnSecureToken: true });
    const options = {
      hostname: 'identitytoolkit.googleapis.com',
      path: `/v1/accounts:signInWithCustomToken?key=${WEB_API_KEY}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (d) => data += d);
     res.on('end', () => {
  const response = JSON.parse(data);
  if (response.error) {
    console.error('❌ Google API Error:', response.error.message);
  } else {
    console.log('\n🚀 COPY THIS FOR PLAYGROUND HEADERS:');
    console.log('Bearer ' + response.idToken);
  }
});
});
    req.write(postData);
    req.end();

  } catch (error) {
    console.error('Error:', error.message);
  }
}

getTokens();
