# Part A: Two Core Feature Suggestions for Coy

## Product Context
Coy's core promise is double-blind privacy ("never who" unless mutual), reinforced across the product: private crush lists with personal nicknames, masked numbers, final non-removable slots, anonymous heads-ups, a visible admirer count with Instagram Story referral cards, and separate chat tabs for Matches, Admirers, and Crushes.

The two suggestions below target the biggest gaps in **match conversion** and **anti-probing integrity** without weakening that core promise.

---

## Feature 1: Verified Instagram Handle Matching

**In one line:** Let users add a crush by verified Instagram handle alongside phone number or email—still one identifier per slot.

**Why Coy needs it:**
Coy's viral growth loop is built around Instagram Stories (the shareable crush-count card explicitly prompts users to add their referral link as an Instagram Story sticker), and its real-world use cases center on casual acquaintances ("from the cafe", "from the library"). Yet adding a crush only supports a phone number or email address. Among college students and young adults, an Instagram handle is often the *only* contact detail they have for a crush. If a user doesn't have a phone number or email, they drop off before consuming even their first free slot, capping both match rate and demand for extra slots.

**How it works:**
- Add optional Instagram handle verification in account settings alongside email verification (via OAuth or a short-lived bio verification token so nobody can claim someone else's handle).
- Normalize and store verified phone numbers, emails, and Instagram handles as keyed hashes mapped to the same internal user ID.
- In `Add a crush`, allow entering a phone number, email, **or** `@handle` (strictly one identifier per slot). Matching resolves across the user's verified identifier graph—so if User A adds User B by `@handle` and User B adds User A by phone, Coy still detects the mutual match.

**Privacy & abuse guardrails:**
- Never indicate whether an entered handle exists on Coy before a mutual match.
- Bind verified handles to the immutable platform account ID (or require re-verification on username changes) so handle recycling/squatting cannot hijack an older crush entry.
- Keep slot finality unchanged so handles cannot be cycled to probe admirers.

**Success metrics:**
- Share of first-time users who add at least one crush within 24 hours of signup.
- Overall match rate per added crush and percentage of matches originating from handle lookups.

---

## Feature 2: Probe Guard (Protecting "Never Who" at Scale)

**In one line:** Rate-limit and monitor add-bursts so having more slots never turns Coy into a guessing game.

**Why Coy needs it:**
Because Coy displays an admirer count (and notifies users when someone adds them), there is a strong incentive for a user with extra slots—earned via referrals or bought via slot packs—to add a batch of acquaintances immediately after receiving a heads-up to deduce who added them. Finality stops *removing* entries, but without velocity controls, cheaper or referral-farmed slots still weaken the "never who" guarantee.

**How it works:**
1. **Tighten referral slot issuance:** Cap referral-earned slots per month and credit a referral only after the invited friend completes Phone OTP verification and adds at least one crush.
2. **Add velocity limits:** Enforce a rolling daily cap or short cooldown on new crush additions, applied equally to free and paid slots.
3. **Burst-probing detection:** Quietly flag accounts that add multiple contacts in a rapid burst right after receiving a "someone has a crush on you" notification or an admirer-count jump, triggering a stricter temporary cooldown.
4. **Zero-leakage messaging:** When a cooldown is hit, show a generic, uniform message that reveals nothing about whether an admirer exists or whether a burst rule triggered.

**Privacy & abuse guardrails:**
- Cooldowns and anomaly scores evaluate only the acting user's own add velocity and notification timestamps; they never inspect or expose admirer identities.
- Paid extra-slot packs remain fully usable—only the pace of adding is smoothed—protecting revenue while preserving trust.

**Success metrics:**
- Percentage of accounts hitting velocity limits and reduction in post-notification burst patterns.
- No drop in genuine crush additions or paid extra-slot conversions.

---

## Considered but Not Chosen
- **Putting both phone and email in a single crush slot:** Rejected due to a privacy/abuse tradeoff—letting a user attach two arbitrary identifiers to one slot enables 2-for-1 slot stuffing (entering two different people's details to test both for one slot), while rejecting mismatched pairs would leak whether a phone number and email belong to the same registered account.
- **Stricter admirer-chat controls (one-note-until-reply + silent block/report):** Valuable safety follow-up for anonymous admirer chats, but secondary to solving top-of-funnel match conversion and core anti-probing integrity first.
- **Clues or hints about who added you:** Directly violates Coy's core double-blind promise.