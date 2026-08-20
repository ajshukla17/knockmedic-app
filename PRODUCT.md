# Product

## Register

product

## Users

Everyday patients and their families — not clinicians. They open KnockMedic in ordinary, often stressful moments: feeling unwell and looking for a doctor, managing an upcoming consultation, chasing a lab result, or in a genuine emergency needing an ambulance. Context is mobile-first, one-handed, frequently distracted or anxious, and spanning a wide age and tech-literacy range (young adults booking video consults through to older users tracking prescriptions). The job to be done: **get the right care and see clearly what's happening, without friction or fear.** On any given screen there is one primary task — book, join, reschedule, track, view — and it must be obvious.

## Product Purpose

KnockMedic is a consumer telemedicine and care-coordination app. It lets patients find and book doctors (video or in-clinic), manage appointments, order lab tests, locate hospitals, request and live-track an ambulance, store health reports, and handle payments — one place for the full care journey. It exists to make healthcare feel accessible and unintimidating for people who find the system opaque and stressful. Success looks like: a user completes their core task (books, joins, or dispatches) quickly and confidently, and comes away feeling looked-after rather than processed.

## Brand Personality

Three words: **calm, trustworthy, human.** The voice is a composed, knowledgeable friend in healthcare — plain-spoken, never clinical jargon, never salesy hype. Sentence case, active verbs, no exclamation-mark urgency except where urgency is real (emergency/ambulance flows). The dominant feeling the interface should produce is **calm and reassured**: health is stressful, and the app's job is to lower anxiety, not add to it. Underneath that calm the user should always feel **in control** — clear status, an obvious next action, nothing hidden. Emergency surfaces are the one deliberate exception where speed and decisiveness lead.

## Anti-references

- **The clinical/sterile government-health portal** — cold, dense, bureaucratic, form-heavy, gray-on-gray. This is the primary thing to avoid. KnockMedic should feel like a calm private clinic, not a hospital intranet or an insurance claims site.
- **Emoji-as-icons / toy-like UI** — cartoonish emoji icons undermine medical trust (recently removed from the appointment screen; keep them out everywhere).
- **Generic SaaS dashboard tropes** — big-number hero metrics, endless identical icon+heading+text card grids, purple gradient accents. Templated startup look.
- **Loud, alarming design** — aggressive reds and urgent banners on non-urgent screens; notification spam. Reserve red and urgency strictly for genuine emergencies.

## Design Principles

1. **Calm is the default; urgency is earned.** Generous spacing, restrained color, gentle motion everywhere — except emergency/ambulance flows, where the design is allowed to become fast and decisive. Never manufacture urgency on routine screens.
2. **One obvious next action per screen.** Every surface has a single primary task and a single primary CTA; secondary actions are visually subordinate. The user never has to hunt for what to do.
3. **Status you can trust at a glance.** Appointment state, ambulance ETA, report readiness, payment status — always shown clearly, paired with icon + text (never color alone), so the user always knows where things stand.
4. **Human, plain language.** Speak like a knowledgeable friend, not a hospital form. Errors explain what happened and how to fix it; empty states invite action; labels name what the user controls.
5. **Consistency is trust.** One shared palette and icon language (`src/theme.js`, vector icons only) across every screen. A medical product earns confidence by feeling coherent and predictable, not by novelty.

## Accessibility & Inclusion

Target **WCAG 2.1 AA**. Body text ≥4.5:1 contrast (large/bold ≥3:1); no meaning conveyed by color alone — always pair with icon or label. Touch targets ≥44×44pt with expanded hit areas for small icons. Honor `prefers-reduced-motion` / OS reduce-motion with crossfade or instant fallbacks on every animation. Support OS Dynamic Type / font scaling without truncation or layout breakage. Respect safe areas (notch, gesture bar). Given the wide age range of users, err toward larger, higher-contrast, clearly-labeled controls over dense or clever ones.
