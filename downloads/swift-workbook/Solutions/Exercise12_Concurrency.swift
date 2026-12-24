public func loadPage(
  title: @Sendable () async throws -> String,
  comments: @Sendable () async throws -> Int
) async throws -> String {
  async let loadedTitle = title()
  async let count = comments()
  return try await "\(loadedTitle) (\(count) comments)"
}

public actor ImageStore {
  private let download: @Sendable (String) async throws -> [UInt8]
  private var tasks: [String: Task<[UInt8], Error>] = [:]

  public init(download: @escaping @Sendable (String) async throws -> [UInt8]) {
    self.download = download
  }

  // Remember the task, and not only its result. Whoever asks later waits for the same task.
  public func image(_ name: String) async throws -> [UInt8] {
    if let running = tasks[name] { return try await running.value }

    let task = Task { [download] in try await download(name) }
    tasks[name] = task
    do {
      return try await task.value
    } catch {
      tasks[name] = nil
      throw error
    }
  }
}
