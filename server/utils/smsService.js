import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

let client = null;

// Only initialize Twilio client if valid credentials are provided
if (accountSid && authToken && accountSid !== 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
  try {
    client = twilio(accountSid, authToken);
    console.log('[SMS] Twilio client initialized');
  } catch (error) {
    console.warn('[SMS Warning] Failed to initialize Twilio client:', error.message);
  }
}

export const sendSMS = async (to, message) => {
  try {
    if (!client || !accountSid || !authToken || !fromNumber) {
      console.warn('[SMS Warning] Twilio credentials not configured. SMS not sent.');
      return { success: false, error: 'Twilio not configured' };
    }

    // Format phone number to international format if needed
    const formattedTo = to.startsWith('+') ? to : `+91${to}`;

    const result = await client.messages.create({
      body: message,
      from: fromNumber,
      to: formattedTo,
    });

    console.log(`[SMS Sent] SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('[SMS Error]', error.message);
    return { success: false, error: error.message };
  }
};

// SMS Templates
export const smsTemplates = {
  donationRequest: (donorName, bloodGroup, units, hospitalName) =>
    `Hi ${donorName}, your blood group ${bloodGroup} is urgently needed! ${units} unit(s) required at ${hospitalName}. Please reply ACCEPT or REJECT. - Blood Donation Finder`,

  donationAccepted: (units, bloodGroup, address, date) =>
    `Thank you for accepting! Donation details: ${units} unit(s) of ${bloodGroup} at ${address} on ${date}. - Blood Donation Finder`,

  donationRejected: () =>
    `Request noted. Your response has been recorded. Thank you for your consideration. - Blood Donation Finder`,

  emergencyAlert: (bloodGroup, units, location) =>
    `EMERGENCY! Need ${units} unit(s) of ${bloodGroup} blood in ${location}. If you can donate, reply HELP ASAP. - Blood Donation Finder`,

  appointmentReminder: (appointmentDate, location) =>
    `Reminder: You have a blood donation appointment on ${appointmentDate} at ${location}. Please arrive 10 minutes early. - Blood Donation Finder`,

  donationCompleted: (certificateId) =>
    `Thank you for donating! Your certificate ID is ${certificateId}. Download from your dashboard. - Blood Donation Finder`,

  accountVerification: (code) =>
    `Your Blood Donation Finder verification code is: ${code}. Valid for 10 minutes. Do not share. - Blood Donation Finder`,

  passwordReset: (resetLink) =>
    `Reset your Blood Donation Finder password: ${resetLink}. Link expires in 10 minutes. - Blood Donation Finder`,
};
