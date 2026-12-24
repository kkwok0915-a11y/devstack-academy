import SwiftUI

struct MenuRow: View {
  let name: String
  let details: String
  let cents: Int

  var priceText: String {
    "$" + (Double(cents) / 100).formatted(.number.precision(.fractionLength(2)).locale(Locale(identifier: "en_AU")))
  }

  var body: some View {
    HStack(alignment: .firstTextBaseline) {
      VStack(alignment: .leading, spacing: 4) {
        Text(name).font(.headline)
        Text(details).font(.subheadline).foregroundStyle(.secondary)
      }
      Spacer()
      Text(priceText).monospacedDigit()
    }
  }
}

#Preview {
  List {
    MenuRow(name: "Flat white", details: "Double shot, warm milk", cents: 450)
    MenuRow(name: "Green tea", details: "From the hills", cents: 400)
  }
}
