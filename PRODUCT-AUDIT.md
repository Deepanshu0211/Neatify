# Neatify product audit — 9 October 2026

The active application is React 18 / Vite inside Tauri 2. App owns file selection, previews, execution, undo, activity, schedules, themes and native controls. LivingRoom provides an alternative entrance to the same organizer. Sheet is the shared dialog. Rust validates and performs file moves. Preserve this workflow.

## Findings before transformation

- Focus sessions, tasks, focus goals, mini windows and setup sharing do not exist. These need working state and native integration, not decorative buttons.
- Room movement alternates between two positions every 14 seconds; mascot blinking repeats every 1.5 seconds. Neither responds adequately to background visibility.
- CozyAudio is unconnected to the active app; App synthesizes a separate completion tone. The ambient implementation retains stopped library sources and schedules variations at fixed intervals.
- Native window configuration has duplicate minimum sizes, fixed maximum sizes and resizable=false. This prevents the requested window-size behavior.
- Settings is one long grid. Shared dialogs omit textareas from keyboard focus trapping. Application shortcuts remain active over unrelated dialogs.
- Styles span App.css, LivingRoom.css, RoomPolish.css and RoomCraft.css with competing specificity. Existing room hit targets depend on SVG percentages; retain these while consolidating new controls into shared tokens.
- Weather already has time sync, timeout, fifteen-minute refresh and an unavailable state. Do not fabricate weather when unavailable.
- Sorting has local validation, collision handling, cancellation and undo. AI sorting must retain the same reviewed plan contract.
- Pip chat and provider settings are in progress from the preceding request. API keys must remain outside saved preferences and exported setups.
- Legacy visual components and WebGL background dependencies remain in the repository. Avoid deleting user work without establishing their external use; keep heavy effects out of the active new experience.

## Verification scope

TypeScript/production build, Rust unit tests, deterministic animation-selection and state tests, browser interaction checks and narrow-window inspection. Live provider requests need a user-owned key. Native multi-monitor, Windows audio devices, signed installers and physical high-DPI combinations cannot be certified by browser checks.

## Implemented and checked — 10 October 2026

- Expanded room layout and paper-style dialogs, corrected clock and mascot-control placement, restored native resize/maximize, and retained classic mode.
- Shared session-only AI credentials for OpenAI, Anthropic, Gemini, OpenRouter and custom HTTPS OpenAI-compatible endpoints. Pip conversation and reviewed AI folder plans use the same provider selection. File sorting validates proposed relative paths and verifies the reviewed plan before moving files.
- Context-aware weighted animation selection with recent-history penalties, cooldowns, irregular delays and visibility/reduced-motion suspension; varied optional audio with separate category volumes.
- Eight focus scenes, appearance controls, focus/break timer, tasks, daily goals, streaks, setup import/export and PNG export. Native always-on-top mini-window implementation shares focus state with the main window.
- Progressive settings, first-run personalization, dialog shortcut isolation and a recoverable render-error screen.
- Automated checks: nine product-state/animation tests and seven Rust tests pass. TypeScript and production build pass.
- Browser checks: provider selection carries between chat and settings; no-key chat remains disabled; PNG export reports success; main/mini focus pause and reset synchronize; 900×600 main and 400×580 mini layouts inspected. Inspected flows produced no browser error logs. Fixed after-midnight focus lighting and disabled native-only close in browser preview.

## Remaining validation and scope

No live AI request was made because no provider key was supplied. No personal files were moved during this verification. The native mini-window launcher and installer need a desktop smoke test; browser synchronization is verified but is not proof of native window behavior. Public hosted sharing links, additional independent mascot characters and exhaustive multi-monitor/audio/DPI certification are not implemented or certified. Existing weather service behavior is retained, including its unavailable state; no weather readings are invented.
