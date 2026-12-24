import SwiftUI

// Lesson: State and bindings
//
// Build a rating with five stars. The rating belongs to the parent view, so StarRating gets
// a binding.
//
// 1. `tap(_:)`: a tap on the third star sets the rating to 3. A second tap on the same star
//    clears it, so the rating is 0 again.
// 2. `isFilled(_:)`: with a rating of 3, the stars 1, 2 and 3 are filled.
// 3. In `body`, show five buttons with the images "star.fill" and "star".

struct StarRating: View {
  @Binding var rating: Int

  func tap(_ star: Int) {
    // your code here
  }

  func isFilled(_ star: Int) -> Bool {
    false  // your code here
  }

  var body: some View {
    Text("\(rating) stars")  // your code here
  }
}

#Preview {
  @Previewable @State var rating = 3
  StarRating(rating: $rating).font(.largeTitle).padding()
}
