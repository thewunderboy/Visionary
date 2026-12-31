// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Visionary",
    platforms: [.macOS(.v13)],
    targets: [
        .executableTarget(name: "Visionary", resources: [.copy("Resources")])
    ]
)
