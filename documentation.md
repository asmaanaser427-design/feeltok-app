# FeelTok: Project documentation

This document explains how our FeelTok MVP is built: how to run it, how its data is stored in Firebase, how the security rules protect it, how every feature works in the code, and how the team tested it.

## Contents

1. [Overview](#1-overview)
2. [How to run](#2-how-to-run)
3. [Folder structure](#3-folder-structure)
4. [Data model (Cloud Firestore)](#4-data-model-cloud-firestore)
5. [Security rules](#5-security-rules)
6. [How each feature works](#6-how-each-feature-works)
7. [Code walkthrough](#7-code-walkthrough)
8. [Firebase console setup](#8-firebase-console-setup)
9. [Testing](#9-testing)
10. [Limits and known issues](#10-limits-and-known-issues)
11. [Task history](#11-task-history)

---

## 1. Overview

**FeelTok** is a small, private, friends-only social app, built as an MVP for **SWE6301 Agile Programming** (module tutor: Ms Renuka Nyayadhish; supervisor: Dr Nuwan Kuruwitaarachchi). Its tagline is *"Just your people. Just how you feel."*

**What makes our version different**
- **The Hi Six.** Every post must be one of six emotional message types: **Love, Gratitude, Apology, Appreciation, Mindfulness, Thank you**. The type says *what kind of message* a post is.
- **Moods.** Separately from the type, a post can carry the author's **mood** (one of happy, sad, angry, love, surprised, funny), and every profile shows a **current mood**.
- **Emotion index.** The Profile tab shows a 7-day calendar of the user's moods (for example *Mon happy, Tue sad*), and admins see the same index on each user's page.
- **Six emotion reactions** instead of a single "like", one per person per post.
- **Friends only, by invite code.** There is no public feed and no search for strangers. People become friends by redeeming a **single-use 6-character invite code**. You only ever see your friends' posts and profiles.
- **One-to-one chat** between friends, which disappears when the friendship ends.
- **Nothing can be edited.** Posts, comments and messages can only be deleted.
- **An admin panel on the web** for moderation (block users, delete posts, comments and accounts).

**Platforms (one codebase)**
- The **user app** is mobile first (iPhone and Android through **Expo Go**) and also runs in a **web browser** (Expo web).
- The **admin panel** is a web-only area at `/admin`, with its own sign-in at `/admin/login`.

**Backend**
FeelTok has no server of its own. The app talks directly to **Firebase Authentication** (email and password) and **Cloud Firestore**, on the free **Spark** plan. Because of that, **`firestore.rules` is the real security layer**: every read and write is checked by Firestore itself, whatever the app's screens do.

---

## 2. How to run

**Prerequisites**
- Node.js (LTS) and npm
- The **Expo Go** app on a phone
- A Firebase project prepared as in [section 8](#8-firebase-console-setup)

**Steps**
1. Run `npm install` in the project folder.
2. Copy `.env.example` to `.env` and fill in the six Firebase web app values (`EXPO_PUBLIC_FIREBASE_API_KEY`, `…_AUTH_DOMAIN`, `…_PROJECT_ID`, `…_STORAGE_BUCKET`, `…_MESSAGING_SENDER_ID`, `…_APP_ID`). Expo only exposes environment variables that start with `EXPO_PUBLIC_` to the app. `.env` is in `.gitignore` and must never be committed.
3. Run `npx expo start`.
   - **Phone:** scan the QR code with Expo Go (Android) or the Camera app (iPhone). Phone and computer must share the same Wi-Fi; otherwise use `npx expo start --tunnel`.
   - **Web version:** press **w** in the Expo terminal, or run `npx expo start --web`.
   - **Admin panel:** in the web version, open `/admin/login`.
4. After changing `.env`, restart with `npx expo start --clear`.

If the keys are missing, `src/config/firebase.js` stops the app straight away with a message explaining how to create `.env`.

---

## 3. Folder structure

**Organisation.** Code is organised **by type**:
- **services** make Firebase calls,
- **hooks** hold state and live data,
- **components** are the UI.

Route files in `app/` stay thin: they never call Firestore directly.

**Naming conventions**
- **Files:** components use `PascalCase` (`PostItem.js`). Hooks start with `use` (`useCurrentUser.js`). Services end in `Service` (`postService.js`). Route files follow Expo Router (`[id].js` is a dynamic segment, `(tabs)` is a layout group, `_layout.js` wraps the routes beside it).
- **Code:** functions start with a verb (`createPost`, `redeemInviteCode`). Booleans start with `is`, `has` or `can` (`isLoading`, `hasPhoto`, `canDelete`). Event handlers start with `handle` (`handleSend`). Constants use `UPPER_SNAKE_CASE` (`MAX_POST_LENGTH`).
- **Comments:** every file opens with a one-line purpose comment, and every function, hook and component has a short comment saying what it takes and returns.
- **Language:** JavaScript only; there are no `.ts`, `.tsx` or `.jsx` files.

| Folder / file | What it contains |
|---|---|
| `app/_layout.js` | Root layout: fonts, the auth provider and the login gate |
| `app/login.js`, `register.js`, `reset-password.js` | The screens logged-out users can open |
| `app/(tabs)/` | The 5 tabs: `index.js` (Home), `friends.js`, `create-post.js` (New post), `profile.js`, `settings.js` |
| `app/post/[id].js` | One post and its comments |
| `app/friend/[uid].js` | A friend's profile |
| `app/chat/[uid].js` | The chat with one friend |
| `app/admin/` | Web-only admin panel: `_layout.js` (guard), `login.js`, `index.js` (Dashboard), `users/index.js`, `users/[uid].js` |
| `src/config/` | `firebase.js`: the Firebase app, Auth and Firestore |
| `src/services/` | All Firebase calls, one file per area |
| `src/hooks/` | Shared state and live data |
| `src/components/` | Reusable UI |
| `src/theme/` | Colours, fonts and spacing |
| `src/constants/` | The 6 emotions and the Hi Six post types |
| `src/utils/` | Validators, error messages, image helper, dates, sharing, platform check |
| `assets/` | Icons, splash image and logo |
| `firestore.rules` | Security rules (source of truth) |
| `.env.example` | The Firebase environment variable names |

### Styling approach

**Brand idea.** FeelTok should feel like *"a shared notebook for your close circle"*: warm, calm and personal. The interface is quiet paper and ink; the feelings supply the colour.

**How styles are written**
- **React Native's `StyleSheet` API only.** There is no CSS framework or styling library. Each component or screen defines its styles in one `StyleSheet.create` block at the bottom of the file.
- **Every value comes from a token.** No colour, font size or spacing value is typed directly into a screen. The only colour values outside the theme are the six emotion colours in `src/constants/emotions.js`.
- **New elements become shared components first.** A new kind of element is added as a shared component, then used by screens. This keeps one look across the app and the web version.

**Design tokens (`src/theme/`)**

| File | Tokens |
|---|---|
| `colors.js` | `paper` `#FAF6F0` (background), `paperRaised` `#FFFDF9` (sheets, inputs), `ink` `#2B2622` (text), `inkSoft` `#6B625A` (secondary text), `line` `#E7DED3` (hairlines), `lineStrong` `#988C7F` (input borders, 3:1 contrast), `accent` `#B4482F` (terracotta: buttons, active tab, links), `accentInk` `#FFFFFF`, `danger` `#A8321F`, `overlay` (dimmed background behind dialogs) |
| `typography.js` | Fonts: **Fraunces** (titles, usernames, moods, empty states) and **Instrument Sans** (everything else). Type scale **32 / 24 / 20 / 17 / 15 / 13**. Named text styles (`title`, `heading`, `body`, `caption`, `mood`, …); post text is 17 with a 25 line height |
| `spacing.js` | Spacing scale **4, 8, 12, 16, 24, 32, 48**, screen padding **20**, corner radius **12**, minimum touch size **44** |

**Emotion colours (`src/constants/emotions.js`).**
- Each of the six emotions has an emoji, a label, a **strong** colour and a pale **tint**.
- Mood chips and my selected reaction use the tint as background and the strong colour as text (for example *😊 feeling happy*).
- Every strong/tint pair meets 4.5:1 contrast.

**Visual rules**
- **Colour:**
  - Strong colour comes only from the accent and the six moods. The **Hi Six** post types use ink and a Feather icon in an outlined tag, never their own colours.
  - No gradients, glass effects, neon or glow.
  - One very soft shadow is allowed, on bottom sheets.
- **Posts:** flat blocks on the paper background separated by a hairline, never cards (and never cards inside cards).
- **Text and icons:**
  - Text is left-aligned; only empty states are centred.
  - One icon set (Feather); emojis are used only for the six emotions.
- **Motion:**
  - Only two small animations: a spring "pop" on a tapped reaction (`EmotionButtons`) and a 220 ms fade when the mood chip changes (`MoodBadge`).
  - Both are skipped when the phone's reduce-motion setting is on (`useReduceMotion`).
- **Accessibility:**
  - Text meets 4.5:1 contrast, and input outlines 3:1.
  - Touch targets are at least 44 px.
  - Statuses and moods never rely on colour alone.
- **Web:** `Screen` and `BottomSheet` limit content to 560 px wide, so lines stay readable in a wide browser window.
- **Admin panel:** a plainer work tool, built from the same colours.
  - Instrument Sans only.
  - A top bar, a side menu and a wide content area (up to 1100 px).
  - Dense tables, and text status labels (`StatusLabel`).
- **Light mode only:** `userInterfaceStyle` is `light` in `app.json`; dark mode is out of scope.

**Reviews.** Every new or changed screen was reviewed against these rules (design critique and accessibility audit) before its task was approved.

---

## 4. Data model (Cloud Firestore)

### 4.1 Firebase services used

| Service | Used? | What for |
|---|---|---|
| **Firebase Authentication** | Yes | Email/Password accounts only (no Google, phone or anonymous sign-in) |
| **Cloud Firestore** | Yes | All app data, including profile pictures |
| Realtime Database | No | Firestore covers live data and richer queries |
| Firebase Storage | No | The project stays on the free Spark plan, and Cloud Storage for new projects needs the paid Blaze plan; pictures are stored as base64 in Firestore instead |
| Cloud Functions | No | Need the paid Blaze plan; all logic runs in the app and is enforced by the rules |
| Firebase Hosting | No | The app runs through Expo Go and the Expo web server |

**Setup.** `src/config/firebase.js` is the only file that initialises Firebase. It reads the config from the `EXPO_PUBLIC_FIREBASE_*` environment variables, reuses the app on hot reload (`getApps()`), and exports `auth` and `db`.
- **Persistence on phones:** `initializeAuth` with `getReactNativePersistence(AsyncStorage)`, so users stay logged in after closing the app.
- **Persistence on the web:** `getAuth`, which keeps the login in the browser's own storage (Firebase's default local persistence).

### 4.2 Collections

| Collection | Document ID | Fields | Written by |
|---|---|---|---|
| `users/{uid}` | The Firebase Auth uid | `username` (string, lowercase), `bio` (string, ≤200), `mood` (emotion id or `null`), `moodHistory` (map: day key such as `"2026-12-03"` → emotion id, last 7 days only; missing until the first mood is chosen), `hasPhoto` (bool), `role` (`"user"` or `"admin"`), `blocked` (bool), `createdAt` (server timestamp) | `authService`, `profileService`, `adminService`, `accountService` |
| `usernames/{username}` | The username itself | `uid` (string) | `authService`, `profileService` |
| `profileImages/{uid}` | The owner's uid | `data` (string: base64 JPEG) | `profileService` |
| `inviteCodes/{CODE}` | The 6-character code | `ownerId` (uid), `usedBy` (uid or `null`), `createdAt` | `friendService` |
| `friendships/{uidA_uidB}` | Both uids sorted and joined with `_` | `members` (array of the 2 uids, sorted), `createdAt` | `friendService` |
| `posts/{postId}` | Automatic ID | `authorId`, `authorUsername`, `text` (1–800), `postType` (Hi Six id), `mood` (emotion id or `null`), `reactionCounts` (map: 6 emotion ids → number), `commentCount` (number), `createdAt` | `postService`, `reactionService`, `commentService`, `profileService` |
| `posts/{postId}/reactions/{uid}` | The reacting user's uid | `emotion` (emotion id), `userId` (uid) | `reactionService` |
| `posts/{postId}/comments/{commentId}` | Automatic ID | `authorId`, `authorUsername`, `text` (1–300), `createdAt` | `commentService`, `profileService` |
| `chats/{chatId}/messages/{messageId}` | `chatId` = the friendship ID; message ID automatic | `senderId` (uid), `text` (1–500, trimmed), `createdAt` (server timestamp) | `chatService` |
| `deletedAccounts/{uid}` | The deleted user's uid | `username`, `joinedAt`, `deletedAt` | `accountService` (admins only) |

**Allowed values** (kept identical in `src/constants/` and `firestore.rules`):
- **Hi Six ids:** `love`, `gratitude`, `apology`, `appreciation`, `mindfulness`, `thank_you`
- **Emotion ids:** `happy`, `sad`, `angry`, `love`, `surprised`, `funny`

### 4.3 How the key data is stored

- **Auth vs database.** Firebase Authentication holds only the email and password. Everything visible in the app lives in `users/{uid}`, which uses the same uid as its ID.
- **Unique usernames.** Firestore has no "unique" constraint, so each username is claimed by creating `usernames/{username}`. Creating a document that already exists counts as an update, which the rules forbid, so two accounts can never own the same name.
- **Friendships.** One document per pair, with an ID built from both uids **sorted** (`getFriendshipId`). The same two people always produce the same ID, so they can't become friends twice, and either side can find the document without a query.
- **Friends-only visibility.** The app finds my friends with `where('members', 'array-contains', uid)` and asks only for posts whose `authorId` is one of them.
- **Invite codes.** The code is the document ID, so codes are unique. It uses 6 characters from an alphabet without look-alikes (no O/0 or I/1). `usedBy` turns a code from unused (`null`) to used (the redeemer's uid).
- **Reactions.** One document per user per post, with the user's uid as its ID, so a person can only ever have one reaction on a post.
- **Chats.** The chat ID is the friendship ID, so two friends always share one chat. There is no parent `chats/{chatId}` document, only its `messages`.
- **Profile pictures.** These are the only images. A picture is cropped square, resized to 300 px, saved as JPEG at decreasing quality (0.7 → 0.5 → 0.35) until it is **under about 300 KB**, and stored as base64 text in `profileImages/{uid}`. The rules cap the text at 420,000 characters, well under Firestore's 1 MiB document limit. Pictures live in their own collection so that loading a profile or a friend list never downloads them.
- **Deleted accounts.** When an admin deletes someone, only `deletedAccounts/{uid}` (username and dates) is left, so the admin table can still show them as "Deleted".
- **Mood history (emotion index).** Stored as the `moodHistory` map on the user's own profile document, not in a separate collection. One entry per day, keyed by the date in the phone's time zone (`"2026-12-03"`); if the mood changes several times in a day, the last one counts. Every save keeps only the last 7 days, so the map never grows past 7 entries. Because it sits on the profile, it loads with the profile (no extra reads) and is deleted with the profile when an account is deleted.

### 4.4 Copied (denormalised) fields and counters

| Field | Copy of | Kept in sync by |
|---|---|---|
| `posts.authorUsername`, `comments.authorUsername` | `users.username` | `changeUsername` rewrites them on all my posts and comments (batches of 450). The rules only let an author change this one field, and only to their current username. |
| `users.hasPhoto` | Whether `profileImages/{uid}` exists | `saveProfilePicture` writes both in one batch. The rules only allow `hasPhoto: true` if the picture really exists. |
| `posts.reactionCounts` | The number of reaction documents per emotion | `toggleReaction` / `removeReaction` change the reaction and the count in one transaction. The rules check the count changes by exactly what the reaction changed. |
| `posts.commentCount` | The number of comments | `addComment` / `deleteComment` change the comment and the count in one batch (+1 / −1). |

Counters mean the feed never has to count documents, which saves reads.

### 4.5 Multi-document writes

| Function (file) | Type | Groups together | Why |
|---|---|---|---|
| `registerUser` (`authService`) | Transaction | Check the username is free → create `usernames/{name}` + `users/{uid}` | Two people signing up with the same name at once can't both succeed |
| `changeUsername` (`profileService`) | Transaction, then batches | Claim the new name, release the old one, update the profile; then update `authorUsername` everywhere | The name swap is all-or-nothing |
| `createInviteCode` (`friendService`) | Transaction (up to 5 tries) | Check the random code is unused → create it | Codes never collide |
| `redeemInviteCode` (`friendService`) | Transaction | Check the code exists, is unused, isn't mine and we aren't friends → mark it used + create the friendship | A code can't be used twice |
| `toggleReaction`, `removeReaction` (`reactionService`) | Transaction | My reaction document + the post's `reactionCounts` | Counts stay right when friends react at the same moment |
| `addComment`, `deleteComment` (`commentService`) | Batch | The comment + `commentCount` ±1 | The count always matches |
| `updateMood` (`profileService`) | Transaction | Read my profile → save `mood` + the trimmed 7-day `moodHistory` | Two quick mood changes can't overwrite each other's history |
| `saveProfilePicture` (`profileService`) | Batch | `profileImages/{uid}` + `hasPhoto: true` | The flag and the picture never disagree |
| `deletePost` (`postService`) | Batch (≤500 writes) | All reactions + all comments + the post | A post is never left half-deleted |
| `deleteAccount`, `deleteUserAccountAsAdmin` (`accountService`) | Batches | Final batch: picture, username and profile (plus the `deletedAccounts` marker for admins) | The profile disappears in one step, after the content |
| `deleteChatMessages` (`chatService`) | Batches of 450 | A chat's messages | Firestore allows 500 writes per batch |

Single writes: `createPost`, `sendMessage`, `updateBio`, `updateMood` when clearing the mood, `setUserBlocked`, the friendship delete in `removeFriend`.

### 4.6 Live data vs one-time reads

**Live (`onSnapshot` real-time listeners):**
- the login state and my own profile
- my friend list and my friends' profiles
- the Home feed
- a user's posts
- an open post and its comments
- my reaction on each post
- my unused invite code
- a friendship (on friend profiles and in chat)
- chat messages
- the admin users table, recent posts and deleted accounts

These make changes appear without refreshing: a new post, a block, a removed friend. Every listener is stopped when its screen closes.

**Loaded once (`getDoc` / `getDocs` / count):**
- **Profile pictures:** cached in memory by `useProfilePicture`, because they are the largest documents and rarely change.
- **Admin dashboard numbers:** `getCountFromServer`, which counts on the server without downloading documents (a **Refresh** button reloads them).
- **The role check at admin sign-in.**
- **The "was this account deleted" check.**
- **The lookups used to clean up during deletion.**

**Paging.** Every long list uses `usePagedListener`:
- It listens to the first page and asks for **one extra item** to know whether there is more.
- **"Show more"** asks the same live query for a bigger page. Firestore's cache means only the new items are downloaded.
- Page sizes: feed 20, a user's posts 20, comments 30, messages 30, admin users 25, recent posts 20. The friend list is paged 20 at a time on the phone, because all of one person's friends are already loaded.

### 4.7 Queries and indexes

| Query | Used by (screen) | Index |
|---|---|---|
| `posts` where `authorId ==` uid, order by `createdAt` desc | Profile tab, friend profile, admin user page (`listenToUserPosts`) | **Composite:** `authorId` Asc + `createdAt` Desc |
| `posts` where `authorId in` [≤30 friends], order by `createdAt` desc | Home feed (`listenToFriendsPosts`) | Same composite index |
| Collection group `comments` where `authorId ==` uid | Change username, account deletion (`getMyComments`) | **Exemption:** `comments.authorId`, collection-group scope |
| Collection group `reactions` where `userId ==` uid | Account deletion (`getPostIdsReactedTo`) | **Exemption:** `reactions.userId`, collection-group scope |
| `friendships` where `members array-contains` uid | Friend list, feed (`listenToMyFriendIds`) | Automatic |
| `users` where document ID `in` [≤30] | Friend list, post screen (`listenToProfiles`) | Automatic |
| `inviteCodes` where `ownerId ==` uid and `usedBy == null` | Share my code (`listenToMyInviteCode`) | Automatic (equality filters) |
| `posts/{id}/comments` order by `createdAt` asc | Post screen, admin (`listenToComments`) | Automatic |
| `chats/{id}/messages` order by `createdAt` desc | Chat (`listenToMessages`) | Automatic |
| `users` order by `createdAt` desc, or `username` range | Admin users table (`listenToUsers`) | Automatic |
| `posts` order by `createdAt` desc | Admin dashboard (`listenToRecentPosts`) | Automatic |
| Count of `users`, `posts`, `users where blocked == true` | Admin dashboard (`getDashboardCounts`) | Automatic |

---

## 5. Security rules

`firestore.rules` is the source of truth and is pasted into the Firebase console. Because the app reads and writes Firestore directly, **hiding a button is not security**: anyone with the app's public keys could call Firestore themselves. The rules decide what is allowed.

### 5.1 Techniques used

- **Identity checks.** `isSignedIn()` blocks everything while logged out. `isOwner(uid)` compares `request.auth.uid` with the document's ID or `authorId`/`senderId`.
- **Role checks.** `isAdmin()` reads the caller's own `users` document and checks `role == 'admin'`. `isNotBlocked()` checks `blocked == false`.
- **Field validation.**
  - `keys().hasOnly([...])` allows no extra fields.
  - Types and lengths are checked (`text.size() <= 800`).
  - Values come from fixed lists (`postType in [...]`, `isValidMood`, and `isValidMoodHistory`, which checks the mood history has at most 7 days and every value is one of the 6 emotions).
  - Usernames and invite codes are checked with regular expressions.
  - Timestamps must equal `request.time`, so the server's time is always used.
- **Change checks.** `diff(resource.data).affectedKeys().hasOnly([...])` limits which fields an update may touch. This is how posts and comments stay uneditable except for `authorUsername`.
- **Cross-document checks.** `get()`, `exists()`, `getAfter()` and `existsAfter()` look at other documents in the same write:
  - A profile can only be created together with its `usernames` claim.
  - A code can only be marked used together with the friendship.
  - Counts may only change together with the matching reaction or comment.
  - A chat is readable only while `friendships/{chatId}` exists.
- **Default deny.** Anything not matched is refused.

### 5.2 Who can do what

| Action | Logged out | User | Blocked user | Admin |
|---|---|---|---|---|
| Read any data | No | Yes, see rows below | Logged out by the app (see note) | Yes, except other people's chats |
| Sign up (create own profile + username) | Via sign-up only | Own only, always `role: "user"`, `blocked: false` | – | – |
| Edit own bio, mood (and mood history), photo, username | No | Yes | Logged out by the app | Yes |
| Change own `role` or `blocked` | No | **Never** | **Never** | **Never** (made by hand in the console) |
| Create a post | No | As themselves, valid fields only | **No** | Yes |
| Edit a post or comment | No | **Never** (only `authorUsername` after a username change) | Never | **Never** |
| Delete a post | No | Own posts only | Own | **Any** post |
| React (add / switch) | No | Own reaction only, with the matching count change | **No** | Yes |
| Comment | No | As themselves, 1–300 chars | **No** | Yes |
| Delete a comment | No | Own comments only | Own | **Any** comment |
| Create / redeem an invite code | No | Own code; redeem others' unused codes once | **No** | Yes |
| See a friendship | No | Only friendships they are in | – | Yes |
| Create a friendship | No | Only one that includes them | **No** | Yes |
| Remove a friendship | No | Their own | Their own | Yes (when deleting an account) |
| Read a chat | No | Only their own chat, while still friends | Logged out by the app | **No** (unless it is their own chat) |
| Send a message | No | As themselves, while friends, 1–500 chars | **No** | Only in their own chats |
| Edit a message | No | **Never** | Never | **Never** |
| Block / unblock users | No | No | No | Other users only, never themselves |
| Delete account data | No | Their own | Their own | Any non-admin user except themselves |
| Create `deletedAccounts` marker | No | No | No | Yes |

**Note on blocked users.** The rules refuse every *creating* action for a blocked user: posting, commenting, reacting, invite codes, friendships and messages. The app also logs them out as soon as `blocked` becomes true (`useCurrentUser`). Reads and edits to their own profile are not separately blocked by the rules (see [section 10](#10-limits-and-known-issues)).

**Deleted accounts.** An account an admin deleted can never create a profile again: the `users` create rule checks that `deletedAccounts/{uid}` does not exist.

### 5.3 Client-side checks

The app also validates input before writing, using `src/utils/validators.js`:
- username format
- password length
- bio, post, comment and message lengths
- invite code format
- Hi Six type

It also disables buttons that would fail. These checks give fast, friendly errors, but they are a convenience; the rules are what actually protect the data.

---

## 6. How each feature works

### 6.1 Sign up (`app/register.js`)
**User sees:** Username, Email, Password and Confirm password. Each problem appears beside its own field.

**In the code:**
- `getRegistrationErrors` checks all fields first.
- `registerUser` (`authService`) creates the Firebase Auth account with `createUserWithEmailAndPassword`. This comes first because Firestore reads require a logged-in user.
- It then runs **one transaction**: if `usernames/{name}` exists, it throws "That username is taken"; otherwise it creates `usernames/{name}` `{ uid }` and `users/{uid}` (`role: "user"`, `blocked: false`, `createdAt` server time).
- If the transaction fails, the half-made login is deleted (`deleteUser`), so the email can be reused.

**Rules:** the `users` create rule requires exactly these values and checks with `getAfter` that the username is claimed for the same uid.

### 6.2 Log in and the login gate (`app/login.js`, `app/_layout.js`, `app/(tabs)/_layout.js`)
**User sees:** email and password. A wrong email or password shows one neutral message.

**In the code:**
- `loginUser` calls `signInWithEmailAndPassword`.
- `AuthProvider` (`useCurrentUser`) listens to `onAuthStateChanged` and then live to `users/{uid}`.
- The **login gate** in `app/_layout.js` sends anyone logged out to `/login` unless the route is `login`, `register`, `reset-password` or `admin`. The tab layout also redirects as a second check.

### 6.3 Log out and reset password (`app/(tabs)/settings.js`, `app/reset-password.js`)
- **Log out:** `logoutUser` (`signOut`). The gate then shows the login screen.
- **Reset password:** `sendResetEmail` calls `sendPasswordResetEmail`. An "unknown email" error is ignored on purpose, and the screen always shows the same neutral message, so nobody can find out who has an account.

### 6.4 Blocked and deleted users (`useCurrentUser`, `app/login.js`)
- If the live profile shows `blocked: true`, the app logs the user out at once, even mid-session. The login screen then says the account was blocked.
- If a logged-in user has no profile, `isAccountDeletedByAdmin` checks `deletedAccounts/{uid}`. If the marker exists, the user is logged out with "This account was deleted by the FeelTok team."

### 6.5 My profile (`app/(tabs)/profile.js`)
**User sees:** a big circular picture, @username, bio, the current mood as a large chip, an **Edit profile** button, the **Emotion index** (their moods over the last 7 days) and their own posts.

**In the code:**
- **Mood:** tapping the mood chip (`MoodBadge`) opens `MoodPicker`, and `updateMood` saves it (one of the 6, or `null`). Choosing a mood also records it as today's entry in `moodHistory` (see 6.5a); clearing the mood leaves the history as it is.
- **Edit profile:** opens a `BottomSheet` with change photo and bio. `updateBio` trims the bio and checks it is at most 200 characters.
- **Photo:** `pickSquareImage({ size: 300 })` (`imageHelper`) opens the picker, crops, resizes and compresses. `saveProfilePicture` writes `profileImages/{uid}` and `hasPhoto: true` in **one batch**. `rememberProfilePicture` puts it in the in-memory cache so every screen shows it straight away.
- **My posts:** `useUserPosts` → `listenToUserPosts` (live, newest first, 20 per page).

### 6.5a Emotion index: mood history for the last 7 days (`EmotionIndex`, `profileService`)
**User sees:** under the profile header, a small calendar of the last 7 days, oldest first and ending with **Today**. Each day shows its weekday, the date, and the mood's emoji and label on that mood's tint (for example *Mon 1 Dec 😊 happy*). A day with no mood shows a dash and "no mood". A new user sees "No moods yet. Choose how you feel above, and today will fill in."

**In the code:**
- `updateMood` runs a **transaction**: it reads my profile, keeps only the entries for the last 7 days (`getRecentDays` in `utils/formatTime.js`), sets today's key (`getDateKey`) to the new mood, and saves `mood` and `moodHistory` together.
- `EmotionIndex` (`src/components/EmotionIndex.js`) takes the `moodHistory` map and draws the 7 days. It reads nothing from Firestore itself: the profile is already live (`useCurrentUser`), so the index updates the moment the mood changes.
- The number of days is `MOOD_HISTORY_DAYS` (7) in `constants/emotions.js`; the rules use the same limit.
- Each day has a screen-reader label such as "Monday 1 Dec: happy". Days are 72 px wide and wrap onto two rows on narrow phones.
- **Admins** see the same component on `/admin/users/[uid]`, read-only.

**Rules:** the owner's profile update may now touch `moodHistory`; `isValidMoodHistory` checks it is a map of at most 7 entries whose values are all valid emotions. Nobody else can write it.

### 6.6 Invite codes and adding friends (`app/(tabs)/friends.js`, `friendService`)
**User sees:** two buttons, **Share my code** and **Enter a friend's code**, each opening a sheet.

**Share my code:**
- `listenToMyInviteCode` follows my unused code live.
- `createInviteCode` makes a random code (`generateInviteCode`). In a transaction it creates the code only if it doesn't exist yet, and retries up to 5 times on a collision.
- **Get a new code** (`replaceInviteCode`) creates the new code before deleting the old one, so I'm never left without one.
- `shareOrCopy` (`utils/share.js`) opens the phone's share sheet, or copies the code on the web.

**Enter a friend's code:**
- `redeemInviteCode` normalises the code (uppercase, no spaces) and validates it.
- It then runs **one transaction** checking that the code exists, is unused, isn't mine, and that we aren't already friends. It marks `usedBy` and creates `friendships/{uidA_uidB}`.
- Errors are specific, for example "That code was already used. Ask your friend for a new one."

**Rules:** a code can only be updated to `usedBy == me` if the friendship also exists after the write (`existsAfter`).

### 6.7 Friend list, search and remove (`app/(tabs)/friends.js`, `useFriendList`, `FriendItem`)
- `useFriendList` listens to my friendship IDs (`listenToMyFriendIds`), then live to their profiles (`listenToProfiles`, in groups of 30 because Firestore `in` queries take at most 30 values).
- Search and paging (20 at a time) happen on the phone.
- Each row shows the picture, @username and mood chip, with **Message** and **Remove**.
- **Remove** asks in a `ConfirmDialog`, then `removeFriend` runs. It first deletes our chat (`deleteChatMessages`), then the friendship. The chat goes first because nobody may read the chat once the friendship is gone.

### 6.8 New post (`app/(tabs)/create-post.js`, `postService`)
**User sees:**
- "What kind of post is this?" with the Hi Six grid (`PostTypePicker`, nothing selected at first).
- A large text area with a counter (max 800).
- "How are you feeling?" (`MoodPicker`, starting at my current mood).
- **Post**, disabled until a type is chosen and there is text.

**In the code:** `createPost(author, { text, postType, mood })` takes the content as **one object**, so a photo could be added later without changing callers. It validates and then adds the post with all six `reactionCounts` at 0, `commentCount` 0 and the server time.

### 6.9 Home feed (`app/(tabs)/index.js`, `useFriendsFeed`)
**User sees:** "Your circle", my friends' posts newest first, pull to refresh, and more posts loading near the end of the list.
- **No friends:** "You have no friends yet." with **Invite friends**.
- **Friends but no posts:** "Your friends haven't posted yet."

**In the code:**
- `useFriendsFeed` follows `useFriendList`.
- `listenToFriendsPosts` opens one live query per group of up to 30 friends, waits until every group has answered, merges them, sorts newest first and cuts to the page size.
- When the set of friends changes, the feed starts again from the first page, so adding or removing a friend changes it by itself.

### 6.10 Posts, reactions and deleting (`PostItem`, `PostBody`, `EmotionButtons`, `reactionService`, `postService`)
- **PostItem** is LinkedIn-style: header (picture, @username, time), the post type tag (`PostTypeTag`) and mood chip, then `PostBody` (text only: the one place a future photo would go), then the reactions and the comment count.
- **Reactions:**
  - `EmotionButtons` shows the six emotions; a count appears only once it is above zero.
  - Tapping calls `toggleReaction`, which in **one transaction** reads my reaction and adds, removes (same emotion again) or switches it, adjusting `reactionCounts` by +1/−1.
  - The tap shows straight away and the emoji does a small "pop" (skipped when the phone's reduce-motion setting is on). If saving fails, the row returns to the saved state.
  - `useMyReaction` keeps my reaction live.
- **Delete post:** only on my own posts. After a `ConfirmDialog`, `deletePost` removes all reactions, all comments and the post in **one batch**. The same function is used by the admin panel and account deletion. There is no edit option anywhere.

### 6.11 Comments (`app/post/[id].js`, `usePostDetails`, `commentService`)
**User sees:** the post, its comments oldest first ("Show more comments" after 30), and a comment box pinned to the bottom.

**In the code:**
- `usePostDetails` listens to the post (`listenToPost`), its comments (`useComments` → `listenToComments`) and the profiles of everyone shown.
- `addComment` trims and validates (1–300), then writes the comment and `commentCount +1` in **one batch**.
- `deleteComment` deletes the comment and `commentCount −1` in one batch. Only my own comments show Delete; moderating others is for admins.

### 6.12 Friend's profile (`app/friend/[uid].js`, `useFriendProfile`)
**User sees:** picture, @username, bio, mood, a **Send a message** button, and their posts (where I can react and comment).

**In the code:**
- `useFriendProfile` listens to the friendship first and only follows the profile while we are friends.
- Anyone else shows "You're not friends with this user."
- Opening my own uid goes to my Profile tab.

### 6.13 Chat (`app/chat/[uid].js`, `useChat`, `chatService`)
**User sees:** the friend's picture and @username at the top, messages oldest at the top and newest at the bottom (mine on the right in terracotta, theirs on the left), the time under each, "Show earlier messages", and a pinned box with a counter and **Send**.

**In the code:**
- `useChat` combines `useFriendProfile` with a paged live listener (`listenToMessages`: newest 30, shown oldest first).
- The listener only runs while we are friends, and stops when the screen closes or the friendship ends.
- A message I just sent shows straight away with Firestore's estimated time until the server's time arrives.
- `sendMessage` trims and validates the text (`validateMessageText`: not empty, not only spaces, ≤500), then saves `{ senderId, text, createdAt: serverTimestamp() }`.
- If the friendship is removed while the chat is open, the screen changes to "You're not friends with this user."

**Rules:** read and create require `friendships/{chatId}` to exist and include me; `senderId` must be me; exactly the 3 fields; `text.trim().size() >= 1` and `≤ 500`; `createdAt == request.time`; no updates.

### 6.14 Settings (`app/(tabs)/settings.js`)
A grouped list: **Account** (Username, Email, Password), **Help** ("How FeelTok works"), **Log out**, and a separate **Danger zone** (Delete account). Each setting opens in a `BottomSheet`.

- **Change username:** `changeUsername` runs one transaction (claim the new name, release the old one, update the profile), then updates `authorUsername` on all my posts and comments in batches.
- **Change password:**
  - `changePassword` checks the new password (6+ characters, different from the current one).
  - `confirmCurrentPassword` logs in again behind the scenes (`reauthenticateWithCredential`), because Firebase requires a fresh login for sensitive changes.
  - Finally `updatePassword` saves the new password.
- **Change email:** `requestEmailChange` confirms the current password, then `verifyBeforeUpdateEmail` sends a link to the new address. The email only changes once that link is clicked.
- **Delete account:** a warning, then the password. `deleteAccount`:
  1. confirms the password,
  2. deletes my chats (`deleteMyChats`),
  3. deletes my reactions and comments on any post (keeping counts right),
  4. deletes my posts (via `deletePost`), friendships and invite codes,
  5. deletes my picture, username and profile in one batch,
  6. deletes the login last, so a failure never leaves a login with no profile.

### 6.15 Admin panel (`app/admin/`, `adminService`, `AdminLayout`, `AdminPostItem`)
- **Guard (`app/admin/_layout.js`):** on phones every `/admin` route redirects to Home. On the web, `/admin/login` is open, and every other page needs `isAdmin`.
- **Sign-in (`/admin/login`):** after `loginUser`, `getUserProfile` reads the role. Non-admins are signed out with "This account isn't an admin."
- **Dashboard (`/admin`):**
  - "Welcome, @username".
  - Three numbers from `getDashboardCounts` (count queries: total users, total posts, blocked users), with Refresh.
  - The most recent posts from all users (`useRecentPosts`), each with Delete.
- **Users (`/admin/users`):**
  - `useAdminUsers` → `listenToUsers`: newest joined first, 25 per page.
  - Search matches usernames that **start with** the text.
  - Deleted accounts from `deletedAccounts` are mixed in, so each row shows Active / Blocked / Deleted (`StatusLabel`).
- **One user (`/admin/users/[uid]`):**
  - Profile info with the **only** Block / Unblock button (`setUserBlocked`).
  - The user's **emotion index** (moods of the last 7 days, `EmotionIndex`), read-only.
  - Each of their posts with its comments, every one with Delete (reusing `deletePost` and `deleteComment`).
  - A Danger zone with **Delete account** (`deleteUserAccountAsAdmin`). This removes all their content, picture, username and profile, and writes `deletedAccounts/{uid}`.
  - The login itself stays: the free plan has no server code that could delete another user's login. The page explains how to remove it by hand in the console.
  - Admins can't block or delete themselves or other admins.

---

## 7. Code walkthrough

### `app/` (routes)
| File | Purpose |
|---|---|
| `_layout.js` | Loads the fonts, wraps the app in `AuthProvider`, runs the login gate and hides the splash screen |
| `login.js` | Log in form, "Forgot password?" link, blocked/deleted messages |
| `register.js` | Sign-up form with field errors |
| `reset-password.js` | Sends the password reset email with a neutral message |
| `(tabs)/_layout.js` | The 5-tab bar (Home, Friends, New post, Profile, Settings) with a second login check |
| `(tabs)/index.js` | Home feed ("Your circle") with pull to refresh and empty states |
| `(tabs)/friends.js` | Share/enter code sheets, friend list with search, Message and Remove |
| `(tabs)/create-post.js` | New post form (Hi Six, text, mood) |
| `(tabs)/profile.js` | My profile, mood picker, emotion index, Edit profile sheet and my posts |
| `(tabs)/settings.js` | Account settings, help, log out and delete account sheets |
| `post/[id].js` | One post, its comments and the pinned comment box |
| `friend/[uid].js` | A friend's profile and posts; "not friends" state |
| `chat/[uid].js` | The chat screen with a friend |
| `admin/_layout.js` | Web-only and admin-only guard; wraps pages in `AdminLayout` |
| `admin/login.js` | Admin sign-in with the role check |
| `admin/index.js` | Dashboard: counts and recent posts |
| `admin/users/index.js` | Users table with search |
| `admin/users/[uid].js` | One user: block, emotion index, delete posts/comments, delete account, deleted-account view |

### `src/config/`
| File | Purpose |
|---|---|
| `firebase.js` | Initialises Firebase from `EXPO_PUBLIC_*` variables; exports `auth` (with persistence) and `db` |

### `src/services/`
| File | Purpose |
|---|---|
| `authService.js` | `registerUser`, `loginUser`, `logoutUser`, `sendResetEmail`, `listenToAuthChanges`, `confirmCurrentPassword`, `changePassword`, `requestEmailChange`, `deleteLogin` |
| `profileService.js` | `changeUsername`, `getUserProfile`, `listenToUserProfile`, `listenToProfiles`, `updateBio`, `updateMood`, `saveProfilePicture`, `getProfilePicture`, `isAccountDeletedByAdmin` |
| `postService.js` | `createPost`, `listenToUserPosts`, `listenToFriendsPosts`, `listenToPost`, `deletePost` |
| `reactionService.js` | `listenToMyReaction`, `toggleReaction`, `removeReaction`, `getPostIdsReactedTo` |
| `commentService.js` | `listenToComments`, `addComment`, `deleteComment`, `getMyComments` |
| `friendService.js` | `getFriendshipId`, `listenToFriendship`, `listenToMyFriendIds`, `removeFriend`, `listenToMyInviteCode`, `createInviteCode`, `replaceInviteCode`, `redeemInviteCode` |
| `chatService.js` | `listenToMessages`, `sendMessage`, `deleteChatMessages` |
| `accountService.js` | `deleteAccount` and `deleteUserAccountAsAdmin`, sharing the content cleanup |
| `adminService.js` | `getDashboardCounts`, `listenToUsers`, `listenToDeletedAccounts`, `listenToDeletedAccount`, `setUserBlocked`, `listenToRecentPosts` |

### `src/hooks/`
| File | Purpose |
|---|---|
| `useCurrentUser.js` | `AuthProvider` + `useCurrentUser`: logged-in user, live profile, `isAdmin`, blocked/deleted logout |
| `usePagedListener.js` | Shared paging for every live list ("Show more" grows the same live query) |
| `useFriendList.js` | My friends' live profiles, sorted by username |
| `useFriendsFeed.js` | The Home feed, following the friend list, with pull to refresh |
| `useUserPosts.js` | One user's posts, paged |
| `usePostDetails.js` | A post, its comments and the people in it |
| `useComments.js` | A post's comments, paged |
| `useMyReaction.js` | My live reaction on one post |
| `useFriendProfile.js` | A friend's profile, only while we are friends |
| `useChat.js` | Chat state: friend, friendship, messages, sending |
| `useProfilePicture.js` | Loads and caches profile pictures |
| `useAdminUsers.js` | Admin users table with deleted accounts mixed in |
| `useRecentPosts.js` | Admin dashboard's recent posts |
| `useReduceMotion.js` | Whether the phone asks for reduced motion |

### `src/components/`
| File | Purpose |
|---|---|
| `Screen.js` | Shared screen wrapper: paper background, safe area, padding, title with the logo, back link |
| `AppButton.js` | Primary / secondary / danger button with loading state |
| `AppTextInput.js` | Labelled input with error, counter, password eye and growing multiline modes |
| `TextButton.js` | Small text-only button |
| `BottomSheet.js` | Modal sheet that slides up from the bottom |
| `ConfirmDialog.js` | Web-safe "are you sure?" dialog used instead of `Alert` |
| `Loader.js`, `EmptyMessage.js`, `ErrorMessage.js`, `SuccessMessage.js` | Loading, empty, error and success states |
| `LoadMoreButton.js` | "Show more" at the end of paged lists |
| `Logo.js` | The notebook-and-heart logo with the wordmark |
| `ProfilePicture.js` | Circular picture or a default person icon |
| `MoodBadge.js` | The tinted mood chip with a colour fade |
| `MoodPicker.js` | The 6-mood chooser with "Clear mood" |
| `EmotionIndex.js` | The 7-day mood calendar (emotion index) on the Profile tab and the admin user page |
| `PostTypePicker.js` | The Hi Six 2×3 grid |
| `PostTypeTag.js` | The outlined Hi Six tag on posts |
| `PostItem.js` | One post (header, labels, body, reactions, comment count, delete) |
| `PostBody.js` | The post's content (text now; the place for a future photo) |
| `EmotionButtons.js` | The six reaction buttons with instant feedback and a "pop" |
| `CommentItem.js` | One comment with Delete on my own |
| `FriendItem.js` | One friend row with Message and Remove |
| `InviteTicket.js` | The invite code shown like a ticket |
| `SettingsRow.js` | One row in the Settings list |
| `ChatHeader.js` | Chat header: friend's picture and @username |
| `MessageList.js` | Scrolling messages with auto-scroll and "Show earlier messages" |
| `MessageItem.js` | One message bubble with its time |
| `MessageInput.js` | The pinned message box with Send |
| `AdminLayout.js` | Admin frame: top bar, side menu (Dashboard, Users) |
| `AdminPostItem.js` | A post and its comments in the admin panel, each with Delete |
| `StatusLabel.js` | Active / Blocked / Deleted label |

### `src/theme/`, `src/constants/`, `src/utils/`
| File | Purpose |
|---|---|
| `theme/colors.js` | All app colours (paper, ink, line, accent, danger…) |
| `theme/typography.js` | Fonts (Fraunces, Instrument Sans), the type scale 32/24/20/17/15/13 and text styles |
| `theme/spacing.js` | Spacing scale, screen padding, corner radius, minimum touch size |
| `constants/emotions.js` | The 6 emotions: id, emoji, label, strong colour, tint; `MOOD_HISTORY_DAYS` (7) |
| `constants/postTypes.js` | The Hi Six: id, label, Feather icon |
| `utils/validators.js` | All input checks and limits; invite code generation |
| `utils/errorMessages.js` | Turns Firebase error codes into friendly messages |
| `utils/formatTime.js` | Post times ("5 min"), message times ("14:05"), full dates, day keys and the last 7 days for the emotion index |
| `utils/imageHelper.js` | Pick, crop, resize and compress an image to base64 (size is a parameter) |
| `utils/share.js` | Share sheet on phones, copy on the web |
| `utils/platform.js` | `IS_WEB`: the one platform check |

### Project root
| File | Purpose |
|---|---|
| `firestore.rules` | Security rules |
| `package.json` | Dependencies and scripts |
| `app.json` | Expo app name, icons, splash, plugins, `feeltok` URL scheme |
| `.env.example` | Firebase environment variable names |
| `.gitignore` | Keeps `node_modules`, `.env` and build folders out of git |

---

## 8. Firebase console setup

1. **Create the project:** [Firebase console](https://console.firebase.google.com) → **Add project** → name it → finish. The **Spark** plan is enough.
2. **Add the web app:** Project settings (gear icon) → General → Your apps → **Web** (`</>`) → register → copy the config values into `.env` as `EXPO_PUBLIC_FIREBASE_*`.
3. **Enable sign-in:** Build → **Authentication** → Get started → Sign-in method → **Email/Password** → Enable → Save.
4. **Create the database:** Build → **Firestore Database** → Create database → choose a location → start in production mode.
5. **Publish the rules:** Firestore Database → **Rules** tab → delete everything → paste the whole `firestore.rules` → **Publish**. Check that the rules show the `chats` and `deletedAccounts` blocks.
6. **Create the indexes** (Firestore Database → **Indexes**):
   - **Composite** → Create index → collection `posts`, `authorId` Ascending, `createdAt` Descending, scope Collection.
   - **Single field** → Add exemption → collection ID `comments`, field `authorId`, scope **Collection group**, Ascending enabled.
   - **Single field** → Add exemption → collection ID `reactions`, field `userId`, scope **Collection group**, Ascending enabled.

   While developing, a missing index prints a link in the Expo terminal; opening it creates the index.
7. **Make an admin:** sign up in the app → Firestore Database → **Data** → `users` → that user's ID → change `role` to `"admin"` → sign in at `/admin/login`.
8. **(Optional) Remove a deleted user's login:** Authentication → Users → search the User UID shown on their admin page → ⋮ → Delete account.

---

## 9. Testing

The team used **manual testing** at the end of every task, recorded and tracked with **Zephyr in Jira**.

### 9.1 Zephyr test management in Jira
- Each feature (user story) in Jira has **Zephyr test cases** linked to it.
- Every test case has a **precondition**, **numbered steps** and an **expected result**.
- Test cycles were run on real phones (Expo Go) and in the browser. Each **execution was recorded as Pass or Fail** in Zephyr, and a failed execution was linked to a bug ticket and run again after the fix.
- A task was approved only when its test cases passed.

| ID | Feature | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|---|
| TC-01 | Sign up | Register with a unique username | App open, logged out | 1. Tap "Create account". 2. Enter a new username, email, password and the same password again. 3. Tap Create account. | Account created, Home opens, `users/{uid}` and `usernames/{name}` exist |
| TC-02 | Sign up | Duplicate username refused | Username "sara_k" already exists | 1. Register with username "sara_k". | "That username is taken. Try another one." beside Username; no account created |
| TC-03 | Login | Wrong password | An account exists | 1. Enter the email and a wrong password. 2. Tap Log in. | One neutral message; stays on login |
| TC-04 | Login gate | Logged-out access blocked | Logged out, web version | 1. Go to `/profile`. | Redirected to the login screen |
| TC-05 | Stay logged in | Login persists | Logged in on a phone | 1. Close Expo Go completely. 2. Reopen the app. | Still logged in on Home |
| TC-06 | Reset password | Neutral reset message | Logged out | 1. Tap "Forgot password?". 2. Enter any email. 3. Tap Send reset link. | Same neutral message whether or not the account exists |
| TC-07 | Profile | Picture, bio and mood saved | Logged in | 1. Edit profile → Change photo → pick a photo. 2. Edit bio → Save. 3. Tap the mood chip → choose a mood. 4. Restart the app. | All three still shown |
| TC-08 | Invite code | Become friends with a code | Accounts A and B, not friends | 1. A: Share my code. 2. B: Enter a friend's code → type A's code → Add friend. | "You and @A are now friends."; each appears in the other's list |
| TC-09 | Invite code | Used code refused | A's code already redeemed | 1. C enters the same code. | "That code was already used. Ask your friend for a new one." |
| TC-10 | New post | Post needs a type | Logged in | 1. Write text without choosing a type. | Post button disabled; hint asks to choose a type |
| TC-11 | New post | Create a post | Logged in | 1. Choose "Gratitude". 2. Write text. 3. Pick a mood. 4. Tap Post. | "Posted." message; post appears on Profile and in friends' feeds with type and mood |
| TC-12 | Feed | Only friends' posts | A friends with B, not with C; all have posts | 1. A opens Home. | Only B's posts shown, newest first |
| TC-13 | Feed | Empty feed | New account, no friends | 1. Open Home. | "You have no friends yet." with Invite friends |
| TC-14 | Reactions | Add, switch, remove | A and B friends; B has a post | 1. A taps 😊. 2. A taps ❤️. 3. A taps ❤️ again. | Counts: happy 1 → love 1 → no count; B sees the same |
| TC-15 | Comments | Comment and delete own | A and B friends | 1. A opens B's post, writes a comment, taps Comment. 2. A deletes it. | Comment appears for both; count +1, then "Comment deleted." and count −1 |
| TC-16 | Delete post | Delete own post | A has a post with reactions and comments | 1. A taps Delete on the post → confirm. | Post, reactions and comments are gone |
| TC-17 | Friend profile | Non-friend blocked | A not friends with C | 1. Open `/friend/<C's uid>` on the web. | "You're not friends with this user." |
| TC-18 | Remove friend | Remove a friend | A and B friends | 1. A: Friends → Remove next to B → confirm. | B leaves A's list and feed; their chat is deleted |
| TC-19 | Chat | Send and receive live | A and B friends, both in their chat | 1. A sends "Hello". | Appears on A's right and on B's left with the time, without refreshing |
| TC-20 | Chat | Empty message refused | Chat open | 1. Type only spaces. | Send stays disabled |
| TC-21 | Settings | Change username | Logged in with posts | 1. Settings → Username → new free name → Save. | New name shown everywhere, including old posts |
| TC-22 | Settings | Delete account | Account with posts, friends and chats | 1. Settings → Delete account → Continue → password → confirm. | Logged out; no data of the account remains in Firestore |
| TC-23 | Admin | Non-admin refused | A normal account | 1. Sign in at `/admin/login`. | "This account isn't an admin."; signed out |
| TC-24 | Admin | Block a user | Admin signed in; B logged in on a phone | 1. Users → B → Block user → confirm. | B is logged out with the blocked message and can't post, comment, react or add friends |
| TC-25 | Admin | Admin deletes an account | Admin signed in; account B exists with posts | 1. Users → B → Delete account → confirm. 2. B tries to log in on a phone. | B shows as "Deleted" in the table; B's data is gone; B is logged out with "This account was deleted by the FeelTok team." |
| TC-26 | Emotion index | Today's mood recorded | Logged in | 1. Profile → tap the mood chip → choose "happy". 2. Choose "sad". | The Today box changes to 😢 sad (the last mood of the day counts); the other days are unchanged |
| TC-27 | Emotion index | History kept across days | A mood was chosen on an earlier day in the last week | 1. Open Profile. | That day shows its mood with the weekday and date; days with no mood show "no mood" |
| TC-28 | Emotion index | Admin sees the index | Admin signed in; user B has chosen moods | 1. Users → B. | B's emotion index shows the same 7 days as on B's Profile tab |

### 9.2 Manual testing on devices
- After every task the team tested it **together on their own phones in Expo Go** (iPhone and Android), and **in a web browser** for the web version and the admin panel.
- **Two or more accounts** were used for anything involving friends (invite codes, feed, reactions, comments, chat, removing friends, blocking).
- **Security rules** were checked by trying actions as a logged-out user, a normal user, a blocked user and an admin, for example opening a non-friend's profile or chat, or signing in to the admin panel with a normal account.
- **Design reviews:** each new or changed screen was reviewed against the brand rules (a design critique and an accessibility audit), and every high-priority finding was fixed before the task was approved.

### 9.3 Demo checklist (two phones)
1. Phone A signs up; phone B signs up.
2. A shares the code; B enters it; both see each other in Friends.
3. A writes a Gratitude post with a mood; it appears in B's feed.
4. B reacts and comments; A sees the counts and the comment live.
5. A and B chat from the friend list; messages appear live on both.
6. A changes username; B sees the new name on A's old post.
7. On the web, an admin signs in, sees the dashboard numbers and blocks B; B is logged out.
8. The admin unblocks B and deletes one of B's comments.
9. B removes A as a friend; the feed and chat change for both.
10. A deletes their account; A's data disappears.

---

## 10. Limits and known issues

**Firebase limits we hit, and our workarounds**

| Limit | Workaround |
|---|---|
| No server code on the Spark plan (no Cloud Functions) | All logic runs in the app; the rules check every write, including counters, using cross-document checks |
| An app can't delete *another* user's login | Admin deletion removes all data and writes `deletedAccounts/{uid}`; the app logs that person out on login; the login is removed by hand in the console |
| No Firebase Storage | Profile pictures stored as compressed base64 (≈300 KB) in their own Firestore collection |
| 1 MiB document limit | Pictures are 300 px JPEG with stepped compression; the rules cap them at 420,000 characters |
| `in` queries accept at most 30 values | Friend IDs split into groups of 30, each with its own listener, merged on the phone |
| 500 writes per batch | Cleanup is batched in 450s; `deletePost` refuses a post with more than 499 attached documents |
| No unique constraints | `usernames/{name}` and ID-based documents (codes, friendships, reactions) |
| No full-text search | Admin search matches the **start** of a username (range query); the friend search runs on the phone |
| Sensitive Auth changes need a recent login | `confirmCurrentPassword` re-authenticates with the current password first |

**Known MVP limitations**
- **Posts and profiles are readable by any logged-in user** in the rules. The friends-only limit is applied by the app's queries (only friends' posts are ever requested, and only friends' profiles are opened).
- **Comment counts:** the rule can check a count changes by exactly ±1 but not which comment caused it, so a user could in theory nudge a count without commenting. The app never does this.
- **Blocked users:** the rules stop every creating action, and the app logs them out, but reads and own-profile edits are not separately blocked in the rules.
- **Chats of admin-deleted accounts:** admins can't read chats, so they can't find those messages to delete them. They stay in the database, but nobody can read them once the friendships are gone.
- **Chat cleanup rule:** either member of a chat may delete its messages (needed for cleanup). A friend could do this outside the app; they could also simply remove the friendship, which deletes the chat.
- **Very large posts:** a post with more than 499 reactions and comments can't be deleted in one batch.
- **Pull to refresh** reconnects the live feed; it does not fetch anything a live listener would not already show.
- **Emotion index:** a day records only a mood the user actively chose that day; a mood kept unchanged from an earlier day does not fill later days. Days use the phone's own time zone, so an admin in another time zone sees the user's days, labelled with the admin's own calendar. Mood history sits on the profile, so like the rest of the profile it is readable by any logged-in user in the rules, though the app only shows it to the owner and admins.
- **Username changes** update posts and comments in batches after the name swap; if this stops halfway, some old items keep the old name until the change is repeated.

---

## 11. Task history

The project plan was prepared by the **Scrum Master**, who divided the MVP into numbered tasks, each with a "done when" condition. The team built one task at a time, tested it together, and approved it before the next task started. Tasks 9A, 9B, 9C, 18, 19 and 20 were added by the team during development.

| Task | What was built |
|---|---|
| 1 | Checked the Firebase connection and login persistence; web support; design system (colours, fonts, spacing, emotions); shared UI components; 5-tab layout; existing screens redesigned |
| 2 | Registration with a unique username (transaction), confirm password and the reset password page |
| 3 | Login, the `useCurrentUser` hook and the login gate; rules require login |
| 4 | Log out on the Settings tab (reset password was already built in Task 2) |
| 5 | Roles and the admin guard: web-only `/admin`, `/admin/login` with a role check, rules stop users changing their role |
| 6 | My profile: picture (base64), bio and current mood |
| 7 | Invite codes and adding a friend (transactions) |
| 8 | Live friend list and removing a friend |
| 9 | Create post: Hi Six type, text and mood |
| 9A | Profile redesign with the Edit profile sheet and my own posts |
| 9B | Settings: change username, password and email; delete account |
| 9C | Friends tab: invite sheet and friend list |
| 10 | Friends feed (chunked `in` queries, pull to refresh, empty states) |
| 11 | Emotion reactions with transactional counts; post limit raised to 800 characters |
| 12 | Comments with batched comment counts |
| 13 | Delete own post with all reactions and comments; only admins moderate comments; bio 200, comments 300 characters |
| 14 | Friend's profile, opened from everywhere; non-friends refused |
| 15 | Settings check: account deletion also removes reactions and comments |
| 16 | Admin panel: dashboard counts, users table, single-user page, block/unblock, delete posts and comments |
| 17 | Final polish: logo on screen titles, admin welcome and recent posts, admin account deletion, full rules review |
| 18 | Pagination on every list; username search for admins and in the friend list |
| 19 | One-to-one chat between friends; removing a friend deletes the chat; unit tests removed in favour of manual testing |
| 20 | Emotion index: a 7-day mood history on the Profile tab and on the admin user page |

**Future: one photo per post.** The code was kept ready for this:
- `imageHelper` takes the size as a parameter.
- `createPost` takes one object.
- A photo would only be added inside `PostBody`.
- All post cleanup lives in `deletePost`.

The change would add a `postImages/{imageId}` collection (base64, about 800 px, under about 900 KB), an optional `imageId` field on posts, an "Add photo" button on New post, saving image and post in one batch, and rules for both.
