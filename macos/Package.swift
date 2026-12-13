// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "LocalShareMac",
    platforms: [
        .macOS(.v13)
    ],
    products: [
        .executable(name: "LocalShareMac", targets: ["LocalShareMac"])
    ],
    targets: [
        .executableTarget(
            name: "LocalShareMac",
            path: "Sources/LocalShareMac"
        )
    ]
)
