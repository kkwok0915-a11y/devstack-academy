import SwiftUI

// The sign-in without a password works only with a server that has DEMO_SIGN_IN=true.
struct SignInView: View {
  let model: AppModel

  @State private var backend = Backend.current
  @State private var isBusy = false
  @State private var problem: String?

  var body: some View {
    NavigationStack {
      Form {
        Section {
          ForEach(["Mia", "Tom", "Ana"], id: \.self) { name in
            Button(name) { signIn(as: name) }
          }
        } header: {
          Text("Who are you?")
        } footer: {
          if let problem {
            Text(problem).foregroundStyle(.red)
          } else if model.wasSignedOut {
            Text("Please sign in again.")
          } else {
            Text("Mia and Tom share a list. Ana shares another one with Tom.")
          }
        }
        .disabled(isBusy)

        Section {
          Picker("Server", selection: $backend) {
            ForEach(Backend.allCases) { Text($0.name).tag($0) }
          }
        } footer: {
          Text("Both servers use the same database, so you see the same lists.")
        }
      }
      .navigationTitle("Shopping")
    }
  }

  private func signIn(as name: String) {
    Backend.current = backend
    isBusy = true
    Task {
      defer { isBusy = false }
      do {
        try await model.signIn(as: name.lowercased())
      } catch is URLError {
        problem = "The \(backend.name) server does not answer. Is it running?"
      } catch {
        problem = "The sign-in did not work."
      }
    }
  }
}
