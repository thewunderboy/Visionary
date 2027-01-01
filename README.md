# Visionary • Mission Control — v2 development

## Find goals

Choose **Find goals** or press **⌘K** on Mac or **Ctrl+K** in Chromium. Search by goal, mission or life area across the current plan, including branches hidden on the timeline. Choose a result to open its goal. Press Enter in the search box to open the first match.

Open goals appear first in deadline order. **Due in next 7 days** covers today and the following six calendar days. Goals stay open until you record completion, even at full progress. Search runs offline and uses the existing v1 plan format. The release scripts still target v1.0.

## First run on Mac

1. Keep this extracted folder in a stable location. Open Package.swift in Xcode 15 or later.
2. Choose the Visionary executable and My Mac, then press Command-R. The deployment target is macOS 13 or later. This project has no third-party dependencies.
3. Open Career in the demo to test the timeline. Select Open my plan to create your own workspace. Select a branch, edit its vision, add a mission, then use + Goal. No account or GitHub setup is needed.

You can also run the project from Terminal in this folder with `swift run Visionary` when a compatible macOS Swift toolchain is installed. This is source code for local development. The project archive contains source only.

## Standalone preview

Open Sources/Visionary/Resources/index.html in a current desktop browser. It runs without a server. Your browser may restrict or clear local file storage. If you see Session only, export before closing. Use a stable filename and browser profile.

## Storage

- The Mac app writes the workspace to ~/Library/Application Support/Visionary/workspace.json. Browser data stays in local storage in that browser. Neither copy syncs to a server.
- Keep the Mac app as your primary workspace if using both. To move a plan, open Data & backup, export JSON and restore it in the matching workspace on the destination. The app keeps one undo revision per plan. Keep backups private. These files are plain text.
- Markdown is a readable snapshot for Obsidian. JSON preserves the editable data. Restoring a backup replaces the selected workspace.
- Demo dates are anchored to 18 May 2027. My plan uses the current date in India. The white cursor appears within the visible period. Use the date range control to locate today. Years restores the four-year overview. Months zooms to six months. Custom ranges support 1–48 months.
- Branch height is decorative. Select an area and choose Set as active branch to move the pulse. Hollow diamonds show planned deadlines. Filled diamonds show actual completion dates. The progress fill shows the fraction of the target reached. Complete records the achievement and its actual date separately from the deadline.
- Verizon covers shorter efforts. Horizon covers sustained work. Pursuit describes how to start. Hardships describe the recurring effort. Achievement states the desired result. Milestone and bounty capture the checkpoint and reward.

## Maintain one project

Edit web/graph.js for the vector timeline, web/app.js for controls, web/model.js for storage and validation, and web/style.css for presentation. Run `sh build.sh` after changing web source to refresh the bundled page. The generated page is shared by Xcode and the standalone version. Run `node test.cjs` for the model tests with Node 20 or newer. No Node runtime is required to use the app.

Sources/Visionary/Visionary.swift hosts the page in SwiftUI and WebKit. The native bridge reads and saves workspace JSON and opens a save panel for exports. Preserve the schema version and stable area order when evolving it. Add migrations before changing field names.

## Verification

Checked the interactive page in Chromium and ran the JS tests on Linux. The Swift target still needs macOS verification. First verify that you can save, quit and reopen the native app. Then test JSON export and restore in the sample workspace before entering real goals. The preview and the native build have separate storage.

## Release on macOS

Run `bash Install.command --build-only` from a graphical macOS 13+ session with Xcode 15+ command line tools and Python 3. The build targets the Mac's architecture. It signs locally with an ad hoc signature, runs check.js inside the packaged WKWebView with disposable storage, and verifies the read-only mounted image, signature and version. This is a local build without Developer ID signing or Apple notarization. Leave Gatekeeper enabled.

The outputs are `dist/Visionary-1.0.dmg` and `dist/Visionary-1.0-Project.zip`. Run `bash Install.command` to also install in ~/Applications and launch. Quit a running copy first. The installer moves an existing copy to a uniquely named backup directory and leaves plan files alone. Check that the window appears and click through the timeline manually.

For portable verification run `sh build.sh`, `node test.cjs` and `python3 browser_test.py` with Playwright and Chromium installed. The browser test uses a temporary profile, checks the bundled page with automated pointer input, restarts Chromium and verifies export contents and JSON restore. Run `python3 package.py` to generate and check the source archive separately.

The GitHub Actions workflow runs on a push to the `visionary-v1-macos` branch or by manual dispatch once on the default branch. It retains the verified DMG and source ZIP as build artifacts. It does not publish a release or install on a personal Mac.
