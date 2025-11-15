const functions = require("firebase-functions");
const admin = require("firebase-admin");
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

// Initialize Firebase Admin SDK
admin.initializeApp();

const app = express();
app.use(cors({origin: true}));
app.use(bodyParser.json());

// Temporary storage for FCM tokens
let vendorToken = "";
let deliveryToken = "";

// Test route
app.get("/", (req, res) => {
  res.send("Kutchbhi Backend (Cloud Functions) is running 🚀");
});

// Register Vendor Token
app.post("/registerVendorToken", (req, res) => {
  vendorToken = req.body.token;
  console.log("📦 Vendor FCM Token Registered:", vendorToken);
  res.json({success: true, token: vendorToken});
});

// Register Delivery Token
app.post("/registerDeliveryToken", (req, res) => {
  deliveryToken = req.body.token;
  console.log("🚚 Delivery FCM Token Registered:", deliveryToken);
  res.json({success: true, token: deliveryToken});
});

// Send Notifications
app.post("/sendOrderNotification", async (req, res) => {
  try {
    const {orderId, customerName, orderCount} = req.body;

    const vendorMessage = {
      token: vendorToken,
      notification: {
        title: "🛍️ New Order Received!",
        body: `You have ${orderCount || 1} new order(s).`,
      },
    };

    const deliveryMessage = {
      token: deliveryToken,
      notification: {
        title: "🚚 Pickup Order Ready!",
        body: `Collect order #${orderId} from ${customerName}.`,
      },
    };

    if (vendorToken) await admin.messaging().send(vendorMessage);
    if (deliveryToken) await admin.messaging().send(deliveryMessage);

    console.log("✅ Notifications sent to vendor and delivery!");
    res.status(200).json({success: true});
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    res.status(500).json({success: false, error: error.message});
  }
});

// Export Express app as a Firebase Cloud Function
exports.api = functions.https.onRequest(app);
