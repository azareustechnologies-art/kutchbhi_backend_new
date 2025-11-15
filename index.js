// index.js
const express = require("express");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ✅ 1️⃣ Import your Firebase service account key
const serviceAccount = require("./serviceAccountKey.json");

// ✅ 2️⃣ Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// ✅ Temporary storage for FCM tokens (for testing)
// In production, you’ll store them in Firestore or your database.
let vendorToken = "";
let deliveryToken = "";

// ✅ 3️⃣ Simple route for testing
app.get("/", (req, res) => {
  res.send("Kutchbhi Backend is running 🚀");
});

// ✅ 4️⃣ Register Vendor Token
app.post("/registerVendorToken", (req, res) => {
  vendorToken = req.body.token;
  console.log("📦 Vendor FCM Token Registered:", vendorToken);
  res.json({ success: true, token: vendorToken });
});

// ✅ 5️⃣ Register Delivery Token
app.post("/registerDeliveryToken", (req, res) => {
  deliveryToken = req.body.token;
  console.log("🚚 Delivery FCM Token Registered:", deliveryToken);
  res.json({ success: true, token: deliveryToken });
});

// ✅ 6️⃣ Send Notifications (Vendor + Delivery)
app.post("/sendOrderNotification", async (req, res) => {
  try {
    const { orderId, customerName, orderCount } = req.body;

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

    // Send to vendor
    if (vendorToken) await admin.messaging().send(vendorMessage);
    // Send to delivery
    if (deliveryToken) await admin.messaging().send(deliveryMessage);

    console.log("✅ Notifications sent to vendor and delivery!");
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ✅ 7️⃣ Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
