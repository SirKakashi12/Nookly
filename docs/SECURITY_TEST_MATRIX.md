# Nookly security test record

Run this matrix with four separate authenticated accounts against the deployed Supabase project. Do not use the service-role key in the app.

| Role | Allowed | Must be denied |
|---|---|---|
| Community owner | Manage own community, channels, members and invitations | Read or modify another private community |
| Moderator | Manage channels and moderate member posts where policy permits | Change owner role, access unrelated private communities |
| Member | Read/join permitted communities, post and message where authorized | Change roles, manage channels, read unrelated private conversations |
| Non-member | Read public communities and global posts | Read private community content, channels or messages |

## Execution record

| Check | Expected result | Status |
|---|---|---|
| User A reads own profile | Allowed | Not yet run |
| User A updates User B profile | Denied | Not yet run |
| Non-member reads private community posts/channels | Denied | Not yet run |
| Member creates a channel without moderator/owner role | Denied | Not yet run |
| User A reads User B direct conversation/messages | Denied | Not yet run |
| User A marks User B notification as read | Denied | Not yet run |
| User A uploads into User B storage folder | Denied | Not yet run |
| Anonymous client reads protected application tables | Denied | Not yet run |

## Known security considerations

- All application tables have RLS enabled in migration 003.
- Profile rows are readable by authenticated users; profile update is restricted to the row owner.
- Storage buckets are configured as public in migration 004. Public object URLs are therefore not suitable for confidential media. Private-community image confidentiality requires private buckets and signed URLs before claiming private media protection.
- This matrix requires execution against the actual Supabase project. SQL policy inspection alone is not a passing test.
