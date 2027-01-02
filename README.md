## 1. Project Information

### 1.1 Project Description

Nookly is a mobile social networking and community application that combines a social news feed with community-based communication. Users can create profiles, publish posts, interact through likes and comments, discover and join communities, participate in community channels, and communicate through direct messages.

The application brings together ideas commonly found in social networking platforms and community chat platforms. A community provides a shared space for its members, including community information, posts, channels, and a member list.

### 1.2 Project Objectives

The project aims to:

- Provide users with a simple mobile platform for social interaction.
- Allow users to create and manage personal profiles.
- Support text and image posts in a shared feed and within communities.
- Allow users to discover, create, join, and participate in communities.
- Provide real-time-style messaging experiences for direct and community conversations.
- Store application data in a centralized backend.
- Apply database-level access control to protect user and community data.
- Deliver an installable Android application that works independently of the Expo development server.

### 1.3 Project Scope

The current version focuses on the following core modules:

1. Authentication and user profiles
2. Social feed and post interactions
3. Community discovery and membership
4. Community channels
5. Direct messaging
6. Community messaging
7. In-app notifications
8. Search and discovery
9. Application settings and state persistence

### 1.4 Project Team

| Role | Name |
|---|---|
| Project Lead / Developer | Jon Christopher P. Belocura |
| Member 1 | Member 1 |
| Member 2 | Member 2 |

*Member names and individual responsibilities can be updated when finalized.*

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile application framework |
| Expo SDK 58 | Development tooling and native module integration |
| TypeScript | Static typing and maintainable application code |
| React Navigation 7 | Stack and bottom-tab navigation |
| Supabase | Backend platform |
| Supabase Auth | User registration, login, and session management |
| Supabase PostgreSQL | Relational application database |
| Supabase Row Level Security (RLS) | Database-level authorization |
| Supabase Storage | Profile and post image storage |
| Supabase Realtime | Live message and data-update delivery |
| Zustand | Client-side state management |
| AsyncStorage | Persistent local state and session storage |
| TanStack Query | Server-state fetching, caching, and synchronization |
| Expo Image Picker | Selecting images from the device |
| Expo File System / File API | Reading image data for uploads |
| Jest and React Native Testing Library | Automated unit and component testing |
| EAS Build | Cloud-based Android application builds |
| Git and GitHub | Source control and project collaboration |

### 2.1 Application Architecture

Nookly uses a modular, feature-oriented architecture. Each major feature is organized separately so that screens, components, hooks, and related logic can be maintained without placing the entire application in one large module.

The main responsibilities are:

- **Presentation layer:** Displays screens and reusable interface components.
- **Navigation layer:** Controls authentication flow, bottom tabs, and screen navigation.
- **State layer:** Stores client-side preferences and temporary application state.
- **Data-fetching layer:** Retrieves backend data, caches results, and coordinates mutations.
- **Service layer:** Centralizes Supabase operations.
- **Backend layer:** Supabase Auth, PostgreSQL, Storage, Realtime, and database policies.

### 2.2 High-Level Data Flow

```text
User
  |
  v
Nookly Mobile Application
  |
  +--> Screens and UI Components
  |
  +--> Navigation
  |
  +--> Zustand / AsyncStorage
  |
  +--> TanStack Query
          |
          v
      Service Functions
          |
          v
       Supabase
          |
          +--> Authentication
          +--> PostgreSQL Database
          +--> Row Level Security
          +--> Storage
          +--> Realtime
```

The mobile application uses the Supabase project URL and publishable key. These `EXPO_PUBLIC_` configuration values are bundled into the client application and must not be treated as server-side secrets. A Supabase secret or service-role key must never be placed in the mobile application or committed to Git.

---

## 3. Main Application Modules

### 3.1 Authentication

The authentication module provides account access and session handling.

**Functions:**

- User registration using email, password, and username.
- User login.
- Persistent authenticated sessions.
- Sign-out.
- Profile creation associated with the authenticated Supabase user.

**Main flow:**

1. A user opens Nookly.
2. The user registers or signs in.
3. Supabase Auth validates the credentials.
4. The application retrieves the user's profile.
5. The user is directed to the main application.

### 3.2 User Profiles

Each user has a public profile containing account information and profile content.

**Profile information includes:**

- Username
- Display name
- Profile picture
- Biography
- User posts
- Community information where available

**Functions:**

- View and edit one's own profile.
- Upload and display an avatar.
- Browse another user's public profile.
- View a user's posts and community information where available.
- Open a user's profile from supported messaging interfaces.

### 3.3 Social Feed and Posts

The social feed displays posts available to the signed-in user.

**Functions:**

- View the feed.
- Create text posts.
- Create image posts.
- Publish posts to the public feed or a community destination.
- Like and unlike posts.
- View and add comments.
- Display post images and interaction counts.
- View posts in community contexts.

Post images are uploaded to Supabase Storage, while post records and their image references are stored in the database.

### 3.4 Community System

Communities provide shared spaces for users with common interests.

**Functions:**

- Discover and search public communities.
- Create a community.
- View community details.
- Join and leave communities, subject to role restrictions.
- View community members and roles.
- Access community posts and channels.
- Support community ownership and moderator roles.

**Community roles:**

| Role | General responsibility |
|---|---|
| Owner | Creates and manages the community and has owner-level permissions |
| Moderator | Helps manage community content and members |
| Member | Participates in the community |

The community creator is assigned the owner role. The owner cannot leave the community through the normal leave action; ownership or deletion must be handled through the appropriate management process.

### 3.5 Community Channels

Channels organize communication inside a community.

**Functions:**

- Create and view text channels.
- Open a channel conversation.
- Send and receive channel messages.
- Display sender information and timestamps.
- Display sender avatars and names for incoming channel messages.
- Open a sender's public profile from the message interface.
- Restrict channel access according to community membership and database permissions.

A general channel is created as part of the community setup flow.

### 3.6 Direct Messaging

Direct messaging allows users to communicate privately with another user.

**Functions:**

- Start or open a direct conversation.
- View the conversation list.
- Search for users to start a conversation.
- Send and receive messages.
- Load message history in pages.
- Display message timestamps and sending states.
- Display the other participant's avatar, display name, and username.
- Open a participant's profile from the chat interface.

The system is designed to maintain one direct conversation per user pair.

### 3.7 Community Messaging

Community messaging takes place inside a community channel.

**Functions:**

- Send messages to a channel.
- Receive new channel messages.
- View message history.
- Display incoming sender avatars and names.
- Open the sender's public profile.
- Enforce channel membership restrictions.

Direct and community messages use the shared messages data model, with each message associated with either a direct conversation or a channel.

### 3.8 Notifications

The current notification module provides **in-app notifications**.

Supported notification concepts include:

- New direct messages.
- New comments on a user's posts.
- Community invitations.
- Unread indicators and read status.

Notifications are stored in the database and displayed inside Nookly.

**Current limitation:** Native operating-system push notification delivery is not confirmed as implemented in this release. In-app notifications should not be described as fully functioning push notifications.

### 3.9 Search and Discovery

Search and discovery help users find people and communities.

**Functions include:**

- Search for user profiles.
- Search for public communities.
- Open a selected user's profile.
- Open a selected community.

### 3.10 Settings and Preferences

The application includes client-side preference management, including theme behavior and persistent preferences where implemented.

The interface supports the configured light/dark/system appearance behavior.

---

## 4. Database and Backend Design

Nookly uses Supabase PostgreSQL as its main application database. Supabase Auth manages user identities, while application records reference authenticated user IDs.

### 4.1 Main Database Tables

The planned database model contains the following principal tables:

| Table | Purpose |
|---|---|
| `profiles` | Public user profile information |
| `communities` | Community details and ownership |
| `community_members` | Community membership and roles |
| `community_invitations` | Invitations to join communities |
| `channels` | Text channels belonging to communities |
| `posts` | Public and community posts |
| `post_likes` | User likes on posts |
| `comments` | Comments on posts |
| `conversations` | Direct conversation records |
| `conversation_members` | Participants and read tracking for direct conversations |
| `messages` | Direct and channel messages |
| `notifications` | In-app notification records |
| `push_tokens` | Device push-token records reserved for push-notification support |

The exact deployed schema is defined by the SQL migrations in the project. The table list above describes the database model; the presence of a `push_tokens` table does not by itself mean native push delivery is active.

### 4.2 Important Relationships

- A profile can create many posts.
- A post can have many comments.
- Users can like many posts, with one like per user per post.
- A community can have many members.
- A community can contain multiple channels.
- A channel can contain many messages.
- A direct conversation has its participating users.
- A direct conversation or channel can contain many messages.
- Notifications belong to a recipient and may reference the event that caused them.

### 4.3 Database Security

Row Level Security (RLS) is used to enforce access permissions in the database.

Examples of intended permission boundaries include:

- Users can update their own profile information.
- Users cannot create posts under another user's identity.
- Users cannot create likes under another user's identity.
- Community membership and role changes are restricted.
- Channel messages are limited to eligible community members.
- Direct messages are limited to conversation participants.
- Users can access and update their own notification records according to the applicable policies.

The interface may hide unavailable actions, but the database remains responsible for enforcing authorization.

### 4.4 Supabase Storage

Storage is used for image uploads.

| Bucket | Purpose |
|---|---|
| `avatars` | User profile pictures |
| `post-images` | Images attached to posts |
| `community-images` | Community images, where configured |

Uploads use user-specific storage paths and applicable Storage policies.

**Security note:** Public Storage buckets allow anyone with an image URL to access that image. If private-community media must be confidential, the relevant bucket and access design should be changed to private storage with signed URLs and suitable policies.

### 4.5 Realtime Communication

Supabase Realtime is used to support updates for messaging and related live interfaces.

The application combines realtime updates with database queries and cache invalidation so that users can receive new messages and recover messages sent while disconnected.

Realtime subscriptions must follow the same authorization boundaries as the underlying conversation or channel.

---

## 5. Navigation and User Journey

The application uses React Navigation with a main tab-based interface and nested screens.

### 5.1 Main User Journey

```text
Launch Nookly
    |
    v
Authentication
    |
    +--> Register
    |
    +--> Login
           |
           v
       Main Application
           |
           +--> Feed
           |     +--> View post
           |     +--> Create post
           |     +--> Like / comment
           |
           +--> Communities
           |     +--> Search communities
           |     +--> Create community
           |     +--> Join community
           |     +--> Community details
           |            +--> Posts
           |            +--> Channels
           |            +--> Members
           |
           +--> Messages
           |     +--> Direct conversations
           |     +--> New message
           |     +--> Community channel chats
           |
           +--> Notifications
           |
           +--> Profile
                 +--> Edit profile
                 +--> View posts
                 +--> View public profile
```

*This is a conceptual user journey, not a claim that every screen is represented as a separate bottom tab.*

---

## 6. Project Structure

The project follows a modular React Native structure. The exact files may evolve as features are maintained.

```text
Nookly/
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── package-lock.json
├── assets/
├── docs/
│   ├── RELEASE_CHECKLIST.md
│   └── SECURITY_TEST_MATRIX.md
├── supabase/
│   └── migrations/
├── src/
│   ├── navigation/
│   ├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── profile/
│   │   ├── posts/
│   │   ├── communities/
│   │   ├── channels/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   └── search/
│   ├── services/
│   ├── stores/
│   ├── query/
│   ├── hooks/
│   ├── theme/
│   ├── types/
│   ├── utils/
│   └── constants/
└── __tests__/
```

### 6.1 Folder Responsibilities

- `navigation/` — Root, authentication, tab, and feature navigation.
- `components/` — Reusable interface components shared across features.
- `features/` — Feature-specific screens, components, and hooks.
- `services/` — Centralized Supabase and backend operations.
- `stores/` — Zustand client-side state.
- `query/` — TanStack Query configuration and query keys.
- `theme/` — Theme tokens and appearance logic.
- `types/` — TypeScript application and database types.
- `utils/` — Validation and shared utility functions.
- `supabase/migrations/` — Database schema and policy history.
- `__tests__/` — Automated tests.

---

## 7. Development Roadmap and Progress

Nookly was developed in thirteen stages.

| Stage | Name | Progress |
|---|---|---|
| 1 | Project Initialization and Foundation | Completed |
| 2 | UI/UX Foundation and App Identity | Completed |
| 3 | Supabase Integration and Database Foundation | Implemented; database integration established |
| 4 | Authentication and User Profiles | Implemented |
| 5 | Social System and News Feed | Implemented; core feed behavior tested |
| 6 | Community System | Implemented |
| 7 | Community Channels | Implemented and user-tested |
| 8 | Direct and Community Messaging | Implemented; some runtime checks were deferred |
| 9 | Notification System | In-app notification system implemented; native push not confirmed |
| 10 | State Management and Data Optimization | Implemented; full runtime verification not recorded |
| 11 | Testing, Security and Bug Fixing | Automated checks completed |
| 12 | Final Polish and Application Preparation | Implemented |
| 13 | Android APK Generation with EAS Build | First APK built and installed; physical-device acceptance testing ongoing |

### 7.1 Stage 11 Test Results

The recorded automated test run reported:

```text
Test Suites: 2 passed, 2 total
Tests:       19 passed, 19 total
```

The project also passed TypeScript and Expo lint checks at the time of the recorded verification. Expo Doctor later reported 20/20 checks passed after dependency deduplication.

These results describe the recorded checks; they do not replace full end-to-end testing of every feature on a physical device.

### 7.2 Stage 12 Fixes and Improvements

The final polish work included improvements to:

- Authentication and profile navigation.
- Public profile viewing.
- Profile editing and avatar uploads.
- Feed and community post image handling.
- Post likes and comments.
- Community post display.
- Messaging participant information.
- Direct-message profile avatars.
- Channel-message profile avatars.
- Expo and Android application configuration.

### 7.3 Stage 13 APK Build

The Android APK was generated using EAS Build with the `preview` profile.

Build configuration:

- Expo project: `@jkashi/Nookly`
- Android application ID: `com.jkashi.Nookly`
- Distribution: Internal
- Android build type: APK
- EAS project ID: `d219c4b2-0b11-4a61-8997-18c50e33cdfb`

The Preview environment was configured with:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

**Recorded installation results:**

- The application ran in the Android emulator.
- The APK was transferred from the OPPO A96 to the Windows computer using ADB for diagnosis.
- ADB installation to the OPPO A96 returned `Success`.

The physical-device functional test is still in progress. Installation success confirms that Android accepted the APK; it does not alone confirm every application feature works correctly.

---

## 8. Testing and Quality Assurance

Testing is performed at multiple levels.

### 8.1 Automated Checks

| Check | Purpose |
|---|---|
| Jest | Unit and component tests |
| React Native Testing Library | UI component behavior |
| TypeScript | Static type checking |
| Expo lint | Code-quality and lint checks |
| Expo Doctor | Expo dependency and configuration checks |

### 8.2 Manual Functional Testing

The following should be tested on both emulator and physical Android device:

- [ ] Application launches without crashing.
- [ ] User registration works.
- [ ] User login works.
- [ ] Session persists after restarting the application.
- [ ] Sign-out works.
- [ ] Profile information loads.
- [ ] Profile editing works.
- [ ] Avatar upload and display work.
- [ ] Feed loads.
- [ ] Text posts can be created.
- [ ] Image posts can be created.
- [ ] Likes and unlikes work.
- [ ] Comments can be created and displayed.
- [ ] Communities can be discovered.
- [ ] Communities can be created.
- [ ] Users can join and leave eligible communities.
- [ ] Community posts load.
- [ ] Channels load.
- [ ] Direct messages can be sent and received.
- [ ] Channel messages can be sent and received.
- [ ] Sender avatars and profile navigation work in chats.
- [ ] In-app notifications appear and can be marked read.
- [ ] The app works with Metro stopped.
- [ ] The app works without the development computer connected.
- [ ] The app works on Wi-Fi and mobile data.

### 8.3 Physical Device Acceptance

Primary physical test device:

| Item | Details |
|---|---|
| Device | OPPO A96 |
| Installation method | Android Package Installer / ADB |
| APK | Nookly preview APK |
| Installation result | ADB returned `Success` |
| Functional acceptance | Ongoing |

---

## 9. Security and Known Limitations

The following items should be considered before a public release:

1. **Storage visibility:** Public image buckets may expose media to anyone who has the URL. Private-community media requires a stronger private-storage design if confidentiality is required.
2. **Push notifications:** In-app notifications are implemented, but native push delivery is not confirmed for the current release.
3. **Blocking and reporting:** These were outside the initial version-one scope and should be considered before opening the platform to a wider public audience.
4. **RLS verification:** Database policies should be tested against real user roles and unauthorized access attempts in the deployed Supabase project.
5. **Secrets:** Never commit `.env`, Supabase secret keys, service-role keys, signing credentials, or other private credentials.
6. **APK signing:** Preserve the EAS Android signing credentials. Future updates to the same installed Android application should use the compatible signing key.
7. **Testing status:** Features not manually tested on the physical device must remain marked as unverified until tested.

---

## 10. Build and Installation Reference

### 10.1 EAS Preview Build

From the project directory:

```powershell
npx eas-cli@latest build --platform android --profile preview
```

The `preview` profile is configured for internal Android APK distribution.

### 10.2 Check EAS Environment Variables

```powershell
npx eas-cli@latest env:list --environment preview
```

Expected variable names:

```text
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

Do not print or share their actual values in project documentation.

### 10.3 ADB Device Check

```powershell
adb devices
```

The physical device should show the status `device`, not `unauthorized`.

### 10.4 Install a Local APK

`adb install` expects an APK file path on the computer. If the APK is stored on the phone, first pull it to the computer:

```powershell
adb -s <device-id> pull /sdcard/Download/Nookly.apk "$env:USERPROFILE\Downloads\Nookly.apk"
```

Then install the local file:

```powershell
adb -s <device-id> install -r "$env:USERPROFILE\Downloads\Nookly.apk"
```

A successful installation returns:

```text
Performing Streamed Install
Success
```

---

## 11. Source Control and Project Links

| Resource | Link |
|---|---|
| GitHub repository | https://github.com/SirKakashi12/Nookly |
| Expo project | https://expo.dev/accounts/jkashi/projects/Nookly |
| EAS builds | https://expo.dev/accounts/jkashi/projects/Nookly/builds |

The repository is the source of truth for application code and version history. This document is a standalone project overview and does not modify the repository.

---

## 12. Future Improvements

Potential improvements for later versions include:

- Native push notifications.
- Private media storage and signed URLs for confidential content.
- Blocking and reporting users or content.
- Message editing and deletion controls.
- Better community moderation tools.
- Expanded automated integration and end-to-end tests.
- Performance improvements for large feeds and message histories.
- Release build and distribution preparation.
- Accessibility and usability testing across more Android devices.

---

## 13. Conclusion

Nookly is a mobile social and community application built with React Native, Expo, TypeScript, and Supabase. It combines user profiles, social posts, community membership, channels, direct messaging, community messaging, and in-app notifications in one application.

The core development stages have been implemented, automated checks have been recorded, and the first standalone Android APK has been built and successfully installed on an OPPO A96 using ADB. The next important step is completing the physical-device functional acceptance checklist and addressing any issues found before wider distribution.
