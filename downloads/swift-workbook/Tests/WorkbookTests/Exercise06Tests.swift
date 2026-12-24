import Testing

@testable import Workbook

@Suite struct Exercise06 {
  @Test func tellsWhereItIs() {
    var parcel = Parcel()
    #expect(parcel.label == "Packed")
    parcel.arrive(in: "Sydney")
    #expect(parcel.label == "On its way in Sydney")
    parcel.deliver(to: "Mia")
    #expect(parcel.label == "Delivered to Mia")
  }

  @Test func staysDelivered() {
    var parcel = Parcel()
    parcel.deliver(to: "Mia")
    parcel.arrive(in: "Perth")
    parcel.deliver(to: "Tom")
    #expect(parcel.status == .delivered(to: "Mia"))
  }

  @Test func aCopyIsIndependent() {
    let first = Parcel()
    var copy = first
    copy.arrive(in: "Hobart")
    #expect(first.status == .packed)
    #expect(copy.status == .onItsWay(city: "Hobart"))
  }
}
