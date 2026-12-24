public func ticket(age: Int) -> String {
  switch age {
  case ..<6: "free"
  case 6...17: "child"
  case 65...: "senior"
  default: "adult"
  }
}

public func countdown(from start: Int) -> String {
  var text = ""
  var number = start
  while number > 0 {
    text += "\(number), "
    number -= 1
  }
  return text + "Go!"
}
