import UniformTypeIdentifiers
import SwiftUI
import WebKit
import AppKit

@main
struct VisionaryApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) var delegate
    var body: some Scene {
        Window("Visionary · Mission Control", id: "main") {
            TimelineWindow().frame(minWidth: 980, minHeight: 680)
        }
        .defaultSize(width: 1380, height: 900)
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

struct TimelineWindow: NSViewRepresentable {
    func makeCoordinator() -> LocalStore { LocalStore() }

    func makeNSView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(
            context.coordinator, contentWorld: .page, name: "visionary"
        )
        let web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = context.coordinator
        web.navigationDelegate = context.coordinator
        #if SWIFT_PACKAGE
        let resource = Bundle.module.url(forResource: "index", withExtension: "html", subdirectory: "Resources")
        #else
        let resource = Bundle.main.url(forResource: "index", withExtension: "html")
        #endif
        guard let page = resource else {
            web.loadHTMLString("<p>Missing interface. Run sh build.sh in the project folder and rebuild.</p>", baseURL: nil)
            return web
        }
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        return web
    }

    func updateNSView(_ nsView: WKWebView, context: Context) {}
}

@MainActor
final class LocalStore: NSObject, WKScriptMessageHandlerWithReply, WKUIDelegate, WKNavigationDelegate {
    private let checking = CommandLine.arguments.contains("--check")
    private let testDir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard checking else { return }
        do {
            guard let script = Bundle.main.url(forResource: "check", withExtension: "js") else {
                throw CocoaError(.fileNoSuchFile)
            }
            let body = try String(contentsOf: script, encoding: .utf8)
            webView.callAsyncJavaScript(body, arguments: [:], in: nil, in: .page) { result in
                try? FileManager.default.removeItem(at: self.testDir)
                if case .success(let value) = result, value as? String == "PASS" {
                    print("Packaged WebKit checks passed")
                    exit(0)
                }
                NSLog("WebKit check failed: %@", String(describing: result))
                exit(1)
            }
        } catch {
            NSLog("WebKit check unavailable: %@", error.localizedDescription)
            exit(1)
        }
    }

    private func storeURL() throws -> URL {
        if checking {
            try FileManager.default.createDirectory(at: testDir, withIntermediateDirectories: true)
            return testDir.appendingPathComponent("workspace.json")
        }
        let base = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                               appropriateFor: nil, create: true)
        let dir = base.appendingPathComponent("Visionary", isDirectory: true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("workspace.json")
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.webView?.url?.isFileURL == true,
              let input = message.body as? [String: Any], let action = input["action"] as? String else {
            replyHandler(nil, "Invalid request.")
            return
        }
        do {
            let url = try storeURL()
            let exists = FileManager.default.fileExists(atPath: url.path)
            switch action {
            case "read":
                let content = exists ? try String(contentsOf: url, encoding: .utf8) : ""
                replyHandler(content, nil)
            case "save":
                var revision = 0
                if exists {
                    let old = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: Any]
                    revision = old?["revision"] as? Int ?? -1
                }
                guard let expected = input["revision"] as? Int, revision == expected,
                      let text = input["text"] as? String,
                      let new = try JSONSerialization.jsonObject(with: Data(text.utf8)) as? [String: Any],
                      new["revision"] as? Int == revision + 1 else {
                    replyHandler(nil, "Workspace changed. Reopen Visionary before editing.")
                    return
                }
                try Data(text.utf8).write(to: url, options: .atomic)
                replyHandler(true, nil)
            case "export":
                guard let text = input["text"] as? String, let name = input["file"] as? String else {
                    replyHandler(nil, "Missing export data.")
                    return
                }
                let panel = NSSavePanel()
                panel.nameFieldStringValue = (name as NSString).lastPathComponent
                if panel.runModal() == .OK, let dest = panel.url {
                    try Data(text.utf8).write(to: dest, options: .atomic)
                }
                replyHandler(true, nil)
            default: replyHandler(nil, "Unknown action.")
            }
        } catch { replyHandler(nil, error.localizedDescription) }
    }

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.allowsMultipleSelection = false
        completionHandler(panel.runModal() == .OK ? panel.urls : nil)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
    }
}
