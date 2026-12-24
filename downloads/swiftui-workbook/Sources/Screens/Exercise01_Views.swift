import SwiftUI

// Lesson: Views, stacks and modifiers
//
// Build one row of a café menu: the name on the left, the price on the right, and a short
// description below the name, in a smaller and lighter font.
//
// 1. `priceText` turns 450 cents into "$4.50".
// 2. The row fills the whole width, and is as high as its text.
//    Look at it in the preview (Editor > Canvas).

struct MenuRow: View {
  let name: String
  let details: String
  let cents: Int

  var priceText: String {
    ""  // your code here
  }

  var body: some View {
    Text(name)  // your code here
  }
}

#Preview {
  List {
    MenuRow(name: "Flat white", details: "Double shot, warm milk", cents: 450)
    MenuRow(name: "Green tea", details: "From the hills", cents: 400)
  }
}
