---
name: kk-interactive-notation
description: Source-faithful, phrase-based interactive Malayalam and Manglish notation for KK choir scores.
---
# KK Interactive Notation Skill — v3 (bilingual phrase-based)

## Goal
Help the choir follow the original score using readable Malayalam and Manglish phrases placed approximately beneath the corresponding printed Malayalam. Exact syllable-to-note alignment is not required.

## Mandatory workflow
1. **Source:** Load the original KK PDF and production `choir-data.js`. Record source versions, song, stanzas, chorus and tunes. Copy Manglish verbatim, including spelling and punctuation. Never generate or correct lyrics. Missing or ambiguous source blocks the affected overlay.
2. **Line delimiters:** Identify musical systems and printed lyric rows from the original score. Use stanza 1 Malayalam and production Manglish to establish which text belongs to each system. Add delimiter metadata, not new lyric characters. Preserve cross-system partial words. Do not infer boundaries from word counts or equal page fractions.
3. **Phrase regions:** Identify approximate phrase transitions from printed Malayalam and musical continuity. Store source-relative start/end positions. Group words into readable phrases; no individual glyph or syllable measurement is required. Flag uncertain mappings instead of guessing.
4. **Space:** Add only enough vertical space immediately below the corresponding Malayalam row. Preserve original score pixels in order and keep all notes, clefs, beams, stems, barlines and Malayalam intact and visible. Never cut through score ink. If no safe insertion is possible, report layout failure rather than damage notation.
5. **Place phrases:** Position each source-exact lyric phrase approximately within its own region, in consistent readable blue type on a common row baseline. Reduce unnecessary horizontal gaps without changing region boundaries. No overlap, clipping or spill into another system. Do not alter lyrics to make them fit.
   On stanza changes, put the selected verse lyrics beneath their corresponding musical systems inside the score, as in KK261. Stanza 1 and the chorus can use the original printed Malayalam. Keep the system images in place and change only the selected underlay. Standalone source text is a fallback for unresolved mappings and does not count as an integrated stanza.
6. **Reuse:** Apply the same musical regions to later stanzas using their corresponding production text. Handle chorus, repeats, different vocal underlays and multiple tunes separately where present. Do not invent repetitions or splits; mark unresolved overlays unavailable rather than showing the wrong stanza.

## Repeated verse music with additional stanza lines

When the score and lyrics establish that a stanza takes two passes through the same verse music, display each written system once. Stack two lyric rows beneath each verse system, with the first pass on top and the second pass below. For four stanza lines across two written systems, place lines 1 and 3 under the first system and lines 2 and 4 under the second. Determine the first-pass musical boundaries before numbering the rows, since a printed lyric line can carry into the next system.

Apply the same pass order in Malayalam and Manglish. Keep phrase guides available on both rows, preserve the printed notation and lyrics, and add only the space needed for both rows. Tell singers to read the upper rows across the verse systems first and the lower rows on the repeat. Keep any chorus on its own systems with identical lyrics across stanza selections. A refrain cue marks the return to the fixed chorus.

Verify the repeat against the score and source lyrics. Check row order, lyric fidelity, guide toggling, and chorus consistency across all affected stanzas and languages at desktop and mobile widths. Flag an unresolved repeat or phrase boundary for review.

## Phrase guides and interaction
- Optional vertical phrase guides, enabled by default, with a Show phrase guides toggle. Guides are separate overlays; keep musical symbols and lyrics legible. They must not change source geometry or text placement.
- Retain stanza/tune selection, previous/next, zoom 25–300%, reset and swipe at 100%.
- Original notation and printed Malayalam remain visible at all times. Use the printed Malayalam for stanza 1 and shared chorus passages in Malayalam mode. Transcribe later Malayalam stanzas from the PDF; verify spelling and punctuation against the print. Save the language preference when browser storage is available.

## Approved viewer baseline
Use KK-Interactive-Notation-Baseline.html, derived from the approved KK150 viewer. Keep the renderer shared and song mappings in data. In both languages, distribute spare width between words within each phrase region. Preserve normal letter spacing, centre single words and pickups, and retain the guide positions. Keep phrase guides enabled by default.

Use the same phrase-placement rules in both languages. Anchor each corresponding phrase to the same score-derived region and apply the same guide and spacing rules when the language changes. Retain the same nominal font size, row spacing, and zoom scaling for both overlays. Use the approved font family for each script. Do not shrink or squeeze Manglish to fit a phrase. If a row cannot fit at the shared size, check the source phrase divisions and flag an unresolved fit issue before marking layout QA as passed. Verify font-size parity, guide placement, and row fit in both modes at desktop and mobile widths. If a verified multiword phrase needs more space, it may wrap at existing word boundaries inside its own score-derived region. Keep the same font size and horizontal guide positions, place continuation text on a lower baseline in that region, and confirm that no lyric reaches into the next system. Keep words intact. A small, song-wide reduction from the baseline font size is allowed when it improves fit. Apply the same nominal size to both languages and all stanzas, keep score-derived guides fixed, and verify readability at the mobile fit width. Record the chosen size and any phrase that still cannot fit.
 
Use the verified page-to-tune map from the score and catalog. Render all pages for the selected tune in order. Verify lyrics through system and page breaks, including pickups and partial words. Distinguish shared chorus rows from stanza-dependent rows using the source. Preserve both language and stanza when switching tunes where available. At fit zoom in production, swipe left for the next stanza and right for the previous stanza. While zoomed in, a fresh outward swipe from the corresponding horizontal edge changes the stanza at the current zoom. At the end of a song, the same gestures follow Service List order when opened from a list, or the song collection order when opened from the library. The direct beta viewer retains its existing gestures.

## QA and release
Use QA-CHECKLIST.md. Source fidelity, system and phrase boundaries, safe layout, actual Chromium rendering at desktop/mobile widths and regression testing are mandatory. Approximate placement is acceptable; wrong musical boundaries are not.

Use one reusable algorithm for all songs. No hardcoded song IDs, coordinates, lyric substitutions, phrase exceptions or per-song rendering code. Source-derived mapping data is allowed; record any manual intervention and unresolved mapping. A manually assisted beta is not proof of successful automation.

Report PASS / FAIL / PENDING for every gate with evidence. A beta may be shared with outstanding gates clearly identified. Never claim QA passed or production ready until all applicable technical gates pass. Production and previously approved songs remain unchanged without explicit user approval.

## Success metric
An unseen KK score and its production Manglish yield a readable, source-faithful interactive beta without manual per-song code changes. Track manual interventions and QA failures. Prioritize choir usability and correct boundaries over pixel-perfect alignment.
