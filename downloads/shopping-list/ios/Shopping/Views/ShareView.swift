import SwiftUI

struct ShareView: View {
  let store: ShoppingStore
  let listId: Int

  @Environment(\.dismiss) private var dismiss
  @State private var name = ""
  @State private var problem: String?

  var body: some View {
    NavigationStack {
      Form {
        Section {
          TextField("Name, for example Ana", text: $name)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
        } footer: {
          if let problem { Text(problem).foregroundStyle(.red) }
        }
      }
      .navigationTitle("Share this list")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
        ToolbarItem(placement: .confirmationAction) {
          Button("Share", action: share).disabled(name.isEmpty)
        }
      }
    }
    .presentationDetents([.medium])
  }

  private func share() {
    Task {
      do {
        try await store.share(listId: listId, with: name.trimmingCharacters(in: .whitespaces).lowercased())
        dismiss()
      } catch let error as Problem where error.code == "no_such_person" {
        problem = "There is nobody with this name."
      } catch {
        problem = "This needs a connection. Please try again later."
      }
    }
  }
}
