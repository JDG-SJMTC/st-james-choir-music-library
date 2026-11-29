# KK Notation QA checklist — v3 (bilingual phrase-based)

| Gate | Required evidence | Status |
|---|---|---|
| Source | Compare every stanza and chorus against production Manglish; exact characters and punctuation preserved, excluding display-only delimiters. Verify Malayalam against the PDF. Account for all source text and source-supported repeats. | PENDING |
| Segmentation | Original score systems and lyric rows identified; source-derived safe insertion positions recorded. | PENDING |
| Boundary | Verify first/last text of each system and each phrase against original Malayalam and production lyrics. Preserve continuations, chorus, repeats and tune boundaries and same-tune page continuations. No invented splits or cross-system spill. | PENDING |
| Layout | Original score pixels preserved in order; no cut through ink, overlap or clipping. Manglish readable below Malayalam, within phrase regions. Approximate placement accepted; consistent blue type and row baseline. Check both languages for word spacing within guides and centred pickups. Guides do not obscure notation. | PENDING |
| Browser | Open actual HTML in Chromium at desktop/mobile widths. Inspect every system, stanza, tune and chorus; test guides on/off and on by default, persisted language choice, navigation, zoom, reset and swipe. Record screenshots and DOM checks. | PENDING |
| Regression | Run unchanged engine on KK8, KK15, KK30, KK78 and KK150 in isolation. No song-specific code or coordinate overrides; record manual interventions and failures. | PENDING |
| Release | Explicit user approval before production deployment or modification of approved songs. | PENDING |

Use PASS / FAIL / PENDING only. Record evidence and failure reason for each gate. A matching row count or syntax check alone is not a pass. No exact syllable-to-note alignment test is required. Unresolved mappings remain unavailable; beta outputs must disclose outstanding gates. Do not claim automated success when manual intervention was required.
