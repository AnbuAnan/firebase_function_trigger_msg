# Group Chat Push Notifications — Firebase Cloud Functions (v2)

> Firestore-triggered Cloud Function that sends an FCM **topic** notification to every member of a group whenever a new message is written — with type-aware previews and tuned Android / APNs delivery.

![Firebase](https://img.shields.io/badge/Firebase-Cloud%20Functions%20v2-FFCA28?logo=firebase&logoColor=black)
![FCM](https://img.shields.io/badge/FCM-topic%20messaging-FF6F00)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)

Written for a Flutter group-chat feature, where each member's app subscribes to `group_<groupId>`.

## How it works

```
Flutter app ──writes──► groups/{groupId}/messages/{messageId}
                                   │
                       onDocumentCreated (v2 trigger)
                                   │
                    build title / body from message type
                                   │
                  FCM send ► topic "group_{groupId}"
                                   │
            every subscribed device gets the notification
```

## Highlights

- **Firestore v2 trigger** — `onDocumentCreated("groups/{groupId}/messages/{messageId}")`
- **Type-aware preview** — text (first 120 chars), 📷 Photo, 🎬 Video, 📄 Document, 🎵 Audio
- **Data payload** for in-app routing — `groupId`, `messageId`, `senderId`, `type`, `preview`, `timestamp`
- **Android** — `priority: high` for prompt delivery
- **iOS / APNs** — `apns-priority: 10`, `apns-push-type: alert`, alert + sound + badge
- **Topic fan-out** — no per-user token lookups, scales with group size for free
- Structured logging with `firebase-functions/logger`

## Message document shape

```json
{
  "senderId": "uid_123",
  "senderName": "Anand",
  "type": 0,
  "text": "Hello team"
}
```

`type`: `0` text · `1` image · `3` video · `4` document · `5` audio

## Client side (Flutter)

```dart
await FirebaseMessaging.instance.subscribeToTopic('group_$groupId');
```

## Deploy

```bash
npm install
firebase emulators:start --only functions   # local
firebase deploy --only functions            # production
```

Requires a Firebase project on the Blaze plan (Cloud Functions v2) and Node.js 20.

## Author

**Anand Gandhi** — Flutter Developer · [GitHub](https://github.com/AnbuAnan) · [LinkedIn](https://linkedin.com/in/anandg2712)
