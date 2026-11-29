# Provenance and release decisions

The November 21 and November 28 task notifications confirmed titles, tracks, timeboxes and partial objectives. Full wording was unavailable. The detailed contracts, acceptance criteria, adversarial scenarios, assessments and evidence for Labs 12 and 13 are reconstructed, not verbatim. Review them before release. No private notification URLs or account identifiers are in learner content.

This branch applies a targeted update to the original repository rather than overwriting the existing eleven lab pages, templates, original license files or other repository metadata. Existing SCO identifiers are preserved. SCORM remains 1.2. Runtime hardening prevents orientation navigation from launching another SCO in the same API session and prevents standalone browser storage from being restored into LMS sessions.

The earlier locally generated draft passed structural, mock runtime and archive checks; this reconciled branch is a distinct candidate and requires its own CI and LMS staging. The replacement overview PPTX is pending binary transfer. Do not treat prior validation as validation of this commit.
