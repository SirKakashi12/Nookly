# Nookly release checklist

## Application readiness

- [ ] Confirm Supabase URL and publishable key are configured as EAS environment variables for the intended build environment.
- [ ] Confirm no service-role key or other server secret is bundled in the app.
- [ ] Confirm Supabase Auth redirect URL includes `nookly://auth/callback`.
- [ ] Verify login, registration, profile editing and logout.
- [ ] Verify feed, post creation, likes and comments.
- [ ] Verify community creation, joining, leaving, channels and membership restrictions.
- [ ] Verify direct messages and channel messages.
- [ ] Verify in-app notifications and unread count.
- [ ] Verify light, dark and system appearance.
- [ ] Verify empty, loading, error and offline states.
- [ ] Review the Stage 11 Jest results and Supabase RLS security matrix.
- [ ] Confirm image upload/privacy requirements before enabling image sharing.
- [ ] Run `npx expo lint`, `npx tsc --noEmit`, `npx expo-doctor`, and `npm test`.

## Android preview APK

1. Install dependencies and ensure the lockfile is committed.
2. Log in to the correct Expo account: `npx eas-cli@latest login`.
3. Configure the EAS project if it has not been linked: `npx eas-cli@latest build:configure`.
4. Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as EAS environment variables for the build environment.
5. Build the internal preview APK: `npx eas-cli@latest build --platform android --profile preview`.
6. Install and smoke-test the downloaded APK on a physical Android device.

## Release notes

- The preview profile produces an installable APK.
- The production profile produces an Android App Bundle (AAB), intended for Play Store distribution.
- A successful cloud build does not replace runtime, security, or backend verification.
- Do not publish until all required checks above are completed or explicitly accepted as known limitations.
