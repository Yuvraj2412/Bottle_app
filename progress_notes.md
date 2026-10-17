# Bottle — where things stand

## The whole v1 feature set is built and working end to end 🎉

**Backend (Supabase):**
- All 7 tables: profiles, bottles, reactions, dm_messages, blocked_users, reports, bottle_seen
- Safety rules baked into the database itself, not just app code: posting cooldown, DM
  permissions, block enforcement, locality age-check, report rate limit
- 9 working functions: catch-bottle, post-bottle, react-to-bottle, send-dm, list-dms,
  list-my-bottles, list-reports, resolve-report (mod), plus direct table access for block/report
- Seed test users + bottles in the DB for testing
- You're set up as a moderator on your own account
- Full endpoint shapes are in api_reference.md

**Frontend (Next.js):**
- Login/signup working, sessions persist
- Home page: region picker, catch a bottle, react, reply via DM, post your own
- DM inbox (`/dms`): received/sent tabs
- My Bottles (`/my-bottles`): everything you've posted + reaction counts + status
- Block + report buttons on whatever bottle you're viewing
- Age verification flow for the locality tier specifically (self-certify button)

**Bugs found and fixed along the way:**
- All 7 Edge Functions were missing CORS headers — every browser call was silently failing
  until this got fixed
- catch-bottle wasn't actually excluding blocked authors — fixed
- The DM checkbox looked available for locality posts even though the backend silently
  forces it off — fixed to actually disable itself

## Locality/anonymity — decided ✅
Kept it anonymous, but added real safeguards: age verification required to view or post
locality bottles (enforced in the database), DMs auto-disabled on every locality post no
matter what the author picks, and reports capped at 15/day per user so mass-reporting can't
be used to target someone locally.

## Still on hold / open 🤔
- **Signup disclaimer** for the freedom-of-speech stance — not built, just a decision for now.
- **Text formatting for poems** (line breaks etc.) — v1 is plain text, fast-follow later.
- **A proper moderator screen** — list-reports/resolve-report work, but there's no UI for them
  yet, just raw function calls.

## Right now 👉
Everything above works but has **zero styling** — plain default HTML. The only big piece left
is turning this into the actual island/ocean look you designed. Everything else is genuinely
done for v1.
