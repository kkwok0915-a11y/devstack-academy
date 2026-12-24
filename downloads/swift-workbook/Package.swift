// swift-tools-version: 6.0
import PackageDescription

let package = Package(
  name: "SwiftWorkbook",
  platforms: [.macOS(.v14)],
  targets: [
    .target(name: "Workbook"),
    .testTarget(name: "WorkbookTests", dependencies: ["Workbook"]),
  ]
)
