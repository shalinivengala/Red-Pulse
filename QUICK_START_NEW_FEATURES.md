# Quick Start Guide - New Features

## 🔐 Two-Factor Authentication (2FA)

### Setup 2FA
```javascript
// Frontend
1. Go to Settings > Security > Enable 2FA
2. Scan QR code with Authenticator app (Google Authenticator, Authy, etc.)
3. Enter the 6-digit code to confirm
4. Save backup codes in a safe place
```

### Login with 2FA
```javascript
// POST /api/auth/login
{ "email": "user@example.com", "password": "password" }
// Response: { "requires2FA": true, "email": "user@example.com" }

// POST /api/auth/verify-2fa
{ "email": "user@example.com", "token": "123456" }
// or
{ "email": "user@example.com", "backupCode": "ABC123DEF" }
```

---

## 📱 SMS Notifications

### Configuration
```bash
# .env
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### Triggering SMS
SMS is automatically sent for:
- Emergency blood requests
- Request status updates
- Donation reminders
- Account verification codes

---

## 🔔 Push Notifications

### Enable Push Notifications
```javascript
// Automatically requests permission on first visit
// Users can also enable in browser settings

// Frontend usage
import { usePushNotifications } from './hooks/usePushNotifications'

function App() {
  const { sendLocalNotification } = usePushNotifications()
  
  // Send notification
  sendLocalNotification('Blood Request', {
    body: 'O+ blood needed urgently',
    tag: 'blood-request'
  })
}
```

---

## 🗺️ Route Navigation

### Using Route Navigation
```javascript
// On Map Component
<MapView 
  showRoute={true}
  routeStart={[17.385, 78.4867]}  // Your location
  routeEnd={[17.395, 78.4877]}    // Donor/Hospital location
  markers={[...]}
/>

// Click "Get Route" button on marker popup
// Leaflet Routing Machine will show turn-by-turn directions
```

---

## 🌍 Multi-Language Support

### Switch Language
```javascript
// Click language selector in Navbar
// English (en) / हिंदी (hi)
// Automatically saves preference

// Programmatic usage
import { useTranslation } from 'react-i18next'

function Component() {
  const { t, i18n } = useTranslation()
  
  return (
    <div>
      <h1>{t('app.title')}</h1>
      <button onClick={() => i18n.changeLanguage('hi')}>
        हिंदी
      </button>
    </div>
  )
}
```

---

## 📊 Regional Analytics

### Viewing Analytics
```javascript
// Admin Dashboard > Analytics > Regional
// Shows:
- Donors by region
- Blood group distribution
- Emergency requests hotspots
- Donation trends by location
- Facility distribution (Hospitals, Blood Banks)
```

### API Usage
```javascript
// GET /api/analytics/regional?city=Mumbai&startDate=2024-01-01&endDate=2024-12-31
// GET /api/analytics/location-stats
// GET /api/analytics/demand-supply?bloodGroup=O%2B
```

---

## 📵 Offline Functionality

### Offline Features
```javascript
// Automatically caches:
- Donor profiles
- Blood requests
- Donations
- Notifications
- User profile

// Offline features available:
- View cached donors
- View cached requests
- Read notifications
- View donation history

// When online:
- Automatic sync occurs
- New data cached for offline
```

### Check Offline Status
```javascript
if (navigator.onLine) {
  console.log('Online')
} else {
  console.log('Offline - using cached data')
}
```

---

## 🚦 Rate Limiting

### Rate Limits per Endpoint
```
General API:        100 requests / 15 minutes
Authentication:     5 attempts / 15 minutes (failed)
Email:              3 requests / 1 hour
Emergency:          10 requests / 1 hour
Search:             30 requests / 1 minute
Chat:               50 messages / 1 minute
```

### Error Response
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## 📜 Certificate Download

### Download Donation Certificate
```javascript
// Frontend button in Donation History
<button onClick={() => downloadCertificate(donationId)}>
  Download Certificate
</button>

// API
GET /api/donations/:id/certificate
// Returns: PDF file
```

---

## 🔧 Configuration Examples

### .env Setup
```bash
# 2FA
TWO_FACTOR_WINDOW=2

# SMS
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# PWA
REACT_APP_PUBLIC_VAPID_KEY=your_public_key
```

---

## 📝 Best Practices

### For Developers
1. Always use rate-limited endpoints
2. Implement offline fallbacks
3. Use i18n keys instead of hardcoded strings
4. Test push notifications with HTTPS
5. Monitor SMS logs for failures
6. Keep 2FA backup codes secure
7. Regularly check analytics for trends

### For Users
1. Enable 2FA for security
2. Save backup codes safely
3. Allow notifications for urgent alerts
4. Keep browser notifications enabled
5. Check offline sync status
6. Review donation history regularly
7. Report fake requests to admin

---

## 🆘 Common Issues & Solutions

### 2FA Not Working
```
✓ Ensure phone time is synchronized
✓ Try backup codes if TOTP fails
✓ Use authenticator app (not SMS)
✓ Check time window in .env (default: 2)
```

### SMS Not Sending
```
✓ Verify Twilio credentials
✓ Check phone format (+country code)
✓ Monitor Twilio dashboard
✓ Verify number is in sandbox (dev)
```

### Push Notifications Silent
```
✓ Use HTTPS (works on localhost in dev)
✓ Check Service Worker in DevTools
✓ Verify notification permission granted
✓ Clear cache and reload
```

### Offline Mode Not Working
```
✓ Check Service Worker registration
✓ Verify IndexedDB in DevTools
✓ Ensure PWA is built in production
✓ Clear cache if data is stale
```

---

## 📚 Additional Resources

- [i18next Documentation](https://www.i18next.com/)
- [Twilio SMS Guide](https://www.twilio.com/docs/sms)
- [PWA Best Practices](https://web.dev/progressive-web-apps/)
- [Speakeasy 2FA](https://github.com/speakeasyjs/speakeasy)
- [Leaflet Routing Machine](https://www.liedman.net/leaflet-routing-machine/)
- [Express Rate Limit](https://github.com/nfriedly/express-rate-limit)

---

**Last Updated**: 2024
**Version**: 2.0.0
