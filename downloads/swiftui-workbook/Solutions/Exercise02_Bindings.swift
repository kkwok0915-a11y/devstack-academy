import SwiftUI

struct StarRating: View {
  @Binding var rating: Int

  func tap(_ star: Int) {
    rating = rating == star ? 0 : star
  }

  func isFilled(_ star: Int) -> Bool {
    star <= rating
  }

  var body: some View {
    HStack {
      ForEach(1...5, id: \.self) { star in
        Button {
          tap(star)
        } label: {
          Image(systemName: isFilled(star) ? "star.fill" : "star")
        }
        .buttonStyle(.plain)
        .foregroundStyle(.orange)
        .accessibilityLabel("\(star) stars")
        .accessibilityAddTraits(isFilled(star) ? .isSelected : [])
      }
    }
  }
}

#Preview {
  @Previewable @State var rating = 3
  StarRating(rating: $rating).font(.largeTitle).padding()
}
