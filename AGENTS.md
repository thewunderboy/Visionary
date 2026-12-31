# Visionary v1.0

When the user says “Finish Visionary v1”, execute the release task below in this project. Work through implementation, tests, packaging, installation and launch. Keep updates quiet unless a decision, permission or genuine blocker needs the user. Answer status requests accurately. Leave v2 features for later.

## Start with the local project

- Confirm the working directory and macOS host. The intended local folder is ~/Documents/Workspace/Visionary. Inspect README, git status, uncommitted changes, nested source folders and scripts before editing. Preserve the user's work and data. Never reset the repo or replace newer files with an older archive.
- If only instructions are present, look for Visionary-1.0-Project.zip in this folder or in Downloads if accessible. Inspect the archive and extract to a staging folder. Bring missing source into the project without overwriting existing files. If unavailable, request that exact archive. The older Visionary-1.0-Source.zip predates the WebKit checks.
- Expected source includes main.m (AppKit and WKWebView), index.html, check.js, Info.plist, Visionary.icns, Install.command, test.cjs and package.py. Adapt to the actual project. No Xcode chat is needed.
- Earlier Linux checks passed simulated navigation and state tests. Native compilation, WebKit interaction, DMG creation and installation remain unverified. Verify them on this Mac. If the host is Linux, finish portable checks and explain the missing Mac access. Do not claim installation.

## Acceptance criteria

1. Preserve the offline Life Realm, timeline and 12 life areas. A single click on any area icon or label opens the correct detail. Check Back, focus, timeline navigation, mission and goal creation, progress, completion and reopening.
2. Polish the Mac interface with readable system typography, consistent spacing, accessible focus, clear button states and usable resizing. Check for overlapping click targets and clipped dialogs. Retain the existing visual identity.
3. Keep Sample and My Plan separate. Test persistence after relaunch, undo, JSON restore and Markdown export using disposable data in an isolated directory. Never use real plans for tests. Preserve ~/Library/Application Support/Visionary/plans.json.
4. Inspect scripts first. Check xcrun, clang, the macOS SDK, codesign and hdiutil. Run bash -n Install.command and node test.cjs where available. Fix issues and rerun. Use bash Install.command --build-only for the native build and WebKit checks. Preserve previous release artifacts before rebuilding. Confirm check.js actually runs against the packaged app. Distinguish scripted checks from manual mouse tests.
5. Verify the DMG with hdiutil verify, mount read-only, check the app signature and bundle version, and detach the image. Keep local ad hoc signing clearly documented. Never disable Gatekeeper or bypass sandbox permissions.
6. Install the verified app into ~/Applications and launch it. Verify the installed path, running process and visible window where possible. If an existing copy differs, preserve it and avoid interrupting unsaved work. Request only necessary access through Codex if blocked.
7. Deliver separate dist/Visionary-1.0.dmg and dist/Visionary-1.0-Project.zip. Include AGENTS.md, README, source, icons, tests, scripts and existing GitHub workflow in the ZIP. Exclude dist, .git, build caches, personal data, credentials and machine-specific logs. Test archive integrity. Do not publish or push.
8. Report exact output paths, tests run, install and launch status, and remaining issues. If anything fails, diagnose and retry within scope. Do not substitute a setup script for the requested DMG.
