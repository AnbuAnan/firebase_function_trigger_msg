// functions/index.js (v2)
const admin = require("firebase-admin");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { logger } = require("firebase-functions");

admin.initializeApp();
const db = admin.firestore();
const messaging = admin.messaging();

exports.onGroupMessageCreated = onDocumentCreated(
  { document: "groups/{groupId}/messages/{messageId}", region: "us-central1" },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const data = snap.data() || {};
    const groupId = event.params.groupId;
    const messageId = event.params.messageId;
    const senderId = data.senderId || "";
    const senderName = data.senderName || "New message";
    const type = data.type || 0;

      let body = "";
      let title = senderName;
    switch (type) {
      case 0: // Text message
        body = (data.text || "").slice(0, 120) || "New message";
        break;
      case 1: // Image
        body = "📷 Photo";
        break;
      case 3: // Video
        body = "🎬 Video";
        break;
      case 4: // Document/PDF
        body = "📄 Document";
        break;
      case 5: // Audio
        body = "🎵 Audio";
        break;
      default:
        body = "New message";
    }

    const payloadData = {
          title: title,
          body: body,
          groupId: groupId,
          messageId: messageId,
          senderId: senderId,
          document: `groups/${groupId}`,
          type: String(type),
          preview: (data.text || "").slice(0, 120),
          timestamp: String(Date.now()),
        };


    try {
      await messaging.send({
        topic: `group_${groupId}`,
        data: payloadData,
        android: { priority: "high" },
         apns: {
                  headers: {
                    "apns-priority": "10",
                    "apns-push-type": "alert",
                  },
                  payload: {
                    aps: {
                           alert: {
                           title: title,
                           body: body,
                             },
                           sound: "default",
                           badge: 1,
                           },
                  },
                },
            });
      logger.info("✅ Data-only message sent successfully", {
        groupId,
        messageId,
        senderId,
        type: type,
      });
    } catch (err) {
      logger.error("Error sending data-only topic message", err);
    }
  }
);
