// Lesson: Async, await and actors
//
// 1. `loadPage` loads two things one after the other. Let both run at the same time.

public func loadPage(
  title: @Sendable () async throws -> String,
  comments: @Sendable () async throws -> Int
) async throws -> String {
  let loadedTitle = try await title()
  let count = try await comments()
  return "\(loadedTitle) (\(count) comments)"
}

// 2. `ImageStore` remembers images. If the same image is asked for twice, it is downloaded
//    only once, even when the second request comes while the first download is still running.
//    A download that has failed is not remembered.

public actor ImageStore {
  private let download: @Sendable (String) async throws -> [UInt8]

  public init(download: @escaping @Sendable (String) async throws -> [UInt8]) {
    self.download = download
  }

  public func image(_ name: String) async throws -> [UInt8] {
    try await download(name)  // your code here
  }
}
