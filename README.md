# FeelTok

*Just your people. Just how you feel.*

**FeelTok** is a private, friends-only app where people tell the ones closest to them how they feel. Our version labels every post as one of the **Hi Six** (Love, Gratitude, Apology, Appreciation, Mindfulness, Thank you), lets the author add their **mood**, and replaces the usual "like" with **six emotion reactions**. Friends join only through **single-use invite codes**, can **chat one-to-one**, and nothing is visible to anyone who is not logged in.

---

## Context

FeelTok is a **minimum viable product (MVP)** built for **SWE6301 Agile Programming**.

- **Module tutor:** Ms Renuka Nyayadhish
- **Supervisor:** Dr Nuwan Kuruwitaarachchi

The project was built in small tasks planned by the **Scrum Master**, one at a time, and the team tested every task together before starting the next one. For the full technical description (data model, security rules, how each feature works and the task history), see **[documentation.md](documentation.md)**.

---

## The platform

| Who | Device | How |
|---|---|---|
| **Users** (family, friends, classmates, colleagues: anyone with a small circle they already know) | iPhone and Android phones | The **FeelTok app**, run through **Expo Go** |
| **Users** | Any computer or phone browser | The **same app in a web browser** (Expo web) |
| **Admins** (the project team) | A laptop browser | The **admin panel** at `/admin`, with its own sign-in at `/admin/login`. It is **web only** and cannot be opened in the phone app. |

---

## Tech stack

- **Expo (React Native):** one JavaScript codebase that runs on iPhone, Android and the web.
- **Expo Router:** file-based navigation; every file in `app/` is a screen or route.
- **JavaScript only:** all source files are `.js`.
- **Firebase Authentication:** accounts with **email and password** (sign-up, login, password reset, email change, account deletion).
- **Cloud Firestore:** the only database. It stores every profile, post, reaction, comment, friendship, invite code, chat message and profile picture.
- **Firestore Security Rules:** the real security layer, because the app talks to Firestore directly with no server of our own.
- **Firebase Spark (free) plan:** Firebase Storage, Cloud Functions and Hosting are not used; Storage and Functions would need the paid Blaze plan (see [documentation.md](documentation.md#10-limits-and-known-issues)).
- **AsyncStorage:** keeps users logged in on phones after the app is closed.
- **expo-image-picker / expo-image-manipulator:** pick, crop, resize and compress profile pictures.
- **expo-clipboard:** copies the invite code on the web, where the share sheet is unreliable.
- **Fraunces and Instrument Sans** (Google Fonts through `@expo-google-fonts`) and **Feather** icons.

---

## Styling approach

FeelTok's look is **"a shared notebook for your close circle"**: warm, calm and personal, never loud.

- **React Native `StyleSheet` only:** no styling library. Each component keeps its styles in a `StyleSheet.create` block at the bottom of its file.
- **Design tokens in `src/theme/`:** every colour, font and spacing value comes from `colors.js`, `typography.js` and `spacing.js`. No screen defines its own.
- **Shared components:** screens are built from the same building blocks (`Screen`, `AppButton`, `AppTextInput`, `BottomSheet`, `ConfirmDialog`, …), so they all look alike.
- **Colour:**
  - The interface is warm **paper** (`#FAF6F0`) and **ink** (`#2B2622`) with one **terracotta accent** (`#B4482F`).
  - The only other strong colours belong to the **six moods**: each has a strong colour and a pale tint, defined in `src/constants/emotions.js`.
  - There are no gradients, glass effects or heavy shadows.
- **Type:** **Fraunces** (a soft serif) for titles, names and moods; **Instrument Sans** for everything else. The type scale is 32 / 24 / 20 / 17 / 15 / 13.
- **Layout:**
  - Spacing comes from a scale (4, 8, 12, 16, 24, 32, 48) with 20 px screen padding.
  - Corners are 12 px and touch targets at least 44 px.
  - Posts are flat blocks separated by hairlines, not cards.
- **Accessibility:**
  - Text meets **4.5:1 contrast**.
  - Moods always show an emoji and a label, not colour alone.
  - Animations are small (a reaction "pop", a mood colour fade) and are skipped when the phone's **reduce motion** setting is on.
- **Light mode only.** The **admin panel** uses the same colours but only Instrument Sans, in a plainer, denser layout for laptops.

---

## Features

**Accounts**
- Sign up with email, password and a **unique username** (3–20 characters: a–z, 0–9, _).
- Log in, log out, and reset a forgotten password by email.
- Stay logged in after closing the app.
- Change username, password or email from Settings (the current password is asked first).
- Delete your account and everything you created.

**Friends**
- Share your personal **6-character invite code** (phone share sheet, or copy on the web).
- Enter a friend's code to become friends. Each code works **once**.
- Get a new code if you shared it with the wrong person.
- See your friends live with their picture and current mood, **search** them, open their profile, **message** them or **remove** them.

**Posts and the feed**
- New post: choose one of the **Hi Six** (required), write up to **800 characters**, and optionally add your **mood**.
- **Home feed ("Your circle"):** only your friends' posts, newest first, live, 20 at a time, with pull to refresh.
- **Six emotion reactions** (happy, sad, angry, love, surprised, funny): one per person per post.
- **Comments** up to **300 characters**, oldest first.
- Delete your own posts and comments. **Nothing can be edited.**

**Profiles**
- Profile picture, bio (up to **200 characters**) and current mood.
- **Emotion index:** a 7-day calendar of your moods on your Profile tab (for example *Mon 😊 happy, Tue 😢 sad*). The last mood you choose each day counts.
- Your own posts on your Profile tab; your friends' profiles and posts on theirs.

**Chat**
- **One-to-one text messages** with a friend, live, up to **500 characters** each, with the time each was sent.
- Only current friends can chat. Removing a friend deletes the chat for both people.

**Admin panel (web, `/admin`)**
- **Dashboard:** total users, total posts, blocked users and the most recent posts.
- **Users:** a searchable table with Active / Blocked / Deleted status.
- **One user's page:** the user's emotion index (moods of the last 7 days); block or unblock, delete any of their posts or comments, or delete their whole account.

---

## Out of scope

These were left out on purpose to keep the MVP small:

- **Editing posts, comments or messages:** to change something, users delete it and write it again.
- **Photos or videos in posts:** posts are text only for now (the code is ready for one photo per post later).
- **A public feed or content for logged-out visitors:** FeelTok is friends-only.
- **Profiles of people who aren't your friends:** only friends can see each other.
- **Filtering the feed by post type:** the feed stays one simple timeline.
- **Group chats, message reactions, read receipts and typing indicators:** chat is one-to-one text only.
- **Notifications:** they would need Cloud Functions, which the free plan doesn't include.
- **Mood history beyond 7 days:** the emotion index keeps only the last week.
- **Replies to comments:** comments are one level only.
- **Search beyond usernames:** only the admin Users search and the friend-list search exist.
- **Dark mode, onboarding slides and custom illustrations:** not needed for the MVP.
- **Admin pages other than Dashboard, Users and one user's page:** the panel is a small work tool.

---

## How to run the project

**Prerequisites**
- **Node.js** (LTS version) and npm
- The **Expo Go** app on your phone (App Store or Google Play)
- A **Firebase project** set up as described in the next section

**Steps**
1. Clone the repository and open the project folder.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your Firebase web app keys (Firebase console → **Project settings → General → Your apps → Web app**). **Never commit `.env`.**
4. Start the app:
   ```bash
   npx expo start
   ```
5. Open it:
   - **Phone:** scan the QR code with Expo Go (Android) or the Camera app (iPhone). The phone and computer must be on the same Wi-Fi, or run `npx expo start --tunnel`.
   - **Web:** press **w** in the Expo terminal, or run `npx expo start --web`.
   - **Admin panel:** in the web version, go to `/admin/login`.
6. If you change `.env`, restart with `npx expo start --clear`.

---

## Firebase setup

In the [Firebase console](https://console.firebase.google.com):

1. **Create a project** (the free **Spark** plan is enough).
2. **Add a web app** (Project settings → General → Your apps → Web) and copy its config values into `.env`.
3. **Authentication → Sign-in method:** enable **Email/Password**.
4. **Firestore Database → Create database:** choose a location and start in production mode.
5. **Firestore Database → Rules:** paste the whole contents of `firestore.rules` and click **Publish**. Repeat this whenever `firestore.rules` changes.
6. **Firestore Database → Indexes:**
   - **Composite index:** collection `posts`, fields `authorId` Ascending + `createdAt` Descending, query scope Collection.
   - **Single field → Add exemption:** collection ID `comments`, field `authorId`, scope **Collection group**, Ascending enabled.
   - **Single field → Add exemption:** collection ID `reactions`, field `userId`, scope **Collection group**, Ascending enabled.

   If an index is missing while developing, the Expo terminal prints a link that creates it in one click.

---

## How to make an admin

Admins are made by hand, because users can never change their own role.

1. Sign up for a normal account in the app.
2. In the Firebase console, open **Firestore Database → Data → users → (that account's user ID)**.
3. Change the field **`role`** from `"user"` to `"admin"` and save.
4. In the web version, sign in at **`/admin/login`**.

---

## File structure

| Folder / file | What it contains |
|---|---|
| `app/` | The screens (Expo Router routes). Route files stay thin and never call Firebase directly. |
| `app/(tabs)/` | The five tabs: Home, Friends, New post, Profile, Settings |
| `app/post/[id].js` | One post with its comments |
| `app/friend/[uid].js` | A friend's profile and posts |
| `app/chat/[uid].js` | The private chat with one friend |
| `app/admin/` | The web-only admin panel: guard, sign-in, Dashboard, Users and one user's page |
| `src/config/firebase.js` | The one place Firebase is initialised (Auth and Firestore) |
| `src/services/` | All Firebase calls, one file per area (auth, profiles, posts, reactions, comments, friends, chat, accounts, admin) |
| `src/hooks/` | Shared state and live data (the logged-in user, the feed, friend list, chat, paging) |
| `src/components/` | Reusable UI building blocks (Screen, AppButton, PostItem, MessageList, ConfirmDialog, …) |
| `src/theme/` | Colours, fonts and spacing: the only place these values are defined |
| `src/constants/` | The 6 emotions and the Hi Six post types (single sources of truth) |
| `src/utils/` | Validators, friendly error messages, image helper, date formatting, sharing, platform check |
| `assets/` | App icons, splash image and the logo |
| `firestore.rules` | The Firestore security rules (source of truth, published in the console) |
| `.env.example` | The names of the Firebase environment variables |
| `app.json`, `package.json` | Expo app settings and the project's dependencies |
| `documentation.md` | The full project documentation |

---

## Licence

This is an **academic project** created for SWE6301 Agile Programming. **All rights reserved to the contributors.** It is not licensed for reuse or redistribution.

---

## Acknowledgments

This project drew on ideas and approaches from these open-source repositories:

- [Socialsquare](https://github.com/tyomll/social-media) by tyomll (MIT): posts, likes and comments with Firebase
- [FlapTalk](https://github.com/fatiharslan-cmd/flaptalk) by FatihArslan-cmd (MIT): adding friends with a unique code
- [expo-firebase-auth-example](https://github.com/justinac0/expo-firebase-auth-example) by justinac0 (MIT): Firebase authentication in Expo
- [react-native-user-avatar](https://github.com/raqso/react-native-user-avatar) by raqso (MIT): profile avatar display
- [minichat](https://github.com/gregoriodelasheras/minichat) by gregoriodelasheras (MIT): real-time messaging with Firestore
- [rn-firechat](https://github.com/aryaminus/rn-firechat) by aryaminus (MIT): friend list and one-to-one chat
