const logger = require("./logger");

let _client = null;

const getClient = () => {
  if (!_client && process.env.TWILIO_ACCOUNT_SID) {
    const twilio = require("twilio");
    _client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return _client;
};

exports.sendChallanSMS = async (to, opts) => {
  const client = getClient();
  if (!client) return;

  const { challanNumber, vehicle_number, violation_type, fine_amount } = opts;
  const body =
    `TMS Alert: Challan ${challanNumber} issued for ${vehicle_number}. ` +
    `Violation: ${violation_type.replace(/_/g, " ")}. Fine: Rs ${fine_amount}. ` +
    `Pay within 60 days to avoid penalty.`;

  try {
    await client.messages.create({
      body,
      from: process.env.TWILIO_FROM_NUMBER,
      to,
    });
    logger.info("SMS sent to %s", to);
  } catch (err) {
    logger.error("SMS send failed: %s", err.message);
    throw err;
  }
};
