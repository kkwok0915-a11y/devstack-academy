import { code, line, pick, prints, typed } from './kinds.js';

export const SWIFT_EXAM = {
  'sf-1': [
    prints(code`
let a = 7
let b = 2
print(a / b)
print(Double(a) / Double(b))`,
      '3\n3.5',
      'Two whole numbers give a whole number, and the rest is cut off. Turn both into a `Double` first, and you get 3.5.'),
    line('The compiler refuses this code. Which line is wrong?', code`
let name = "Mia"
var age = 30
var text = name
text = "Tom"
age = "31" «
print(name, age, text)`,
      '`age` is a whole number from the first line on, and it stays one. The type never changes, even with `var`.', { fails: true }),
  ],
  'sf-2': [
    prints(code`
for i in 1..<5 where i != 2 {
  print(i)
}`,
      '1\n3\n4',
      '`..<` leaves out the 5, and `where` skips the 2.'),
    prints(code`
let score = 85
switch score {
case 50...: print("passed")
case 80...: print("very good")
default: print("try again")
}`,
      'passed',
      'The first case that fits wins, and 85 is also 50 or more. The stricter case has to come first.'),
  ],
  'sf-3': [
    prints(code`
func add(_ x: inout Int, by n: Int = 10) {
  x += n
}
var points = 1
add(&points)
add(&points, by: 5)
print(points)`,
      '16',
      '`inout` changes the variable outside. The first call uses the default 10, and the second one adds 5.'),
    line('The compiler refuses this code. Which line is wrong?', code`
func shout(_ text: String, times: Int) -> String {
  var result = ""
  text = text.uppercased() «
  for _ in 0..<times { result += text }
  return result
}
print(shout("hi", times: 2))`,
      'Parameters are constants. Write `let loud = text.uppercased()`, and go on with that.', { fails: true }),
  ],
  'sf-4': [
    prints(code`
let a = [1, 2, 3]
var b = a
b.append(4)
let ages = ["Mia": 30]
print(a.count, b.count, ages["Tom"] ?? 0)`,
      '3 4 0',
      'Arrays are values, so b is a copy. There is no Tom in the dictionary, and `??` gives the 0.'),
  ],
  'sf-5': [
    prints(code`
let name: String? = nil
let number = Int("12a") ?? -1
print(name?.count ?? 0)
print(number)`,
      '0\n-1',
      '`name?.count` is nil without a name. `Int("12a")` is nil too, because the whole text has to be a number.'),
    line('This code compiles, but it crashes. In which line?', code`
let ages = ["Mia": 30, "Ana": 25]
let mia = ages["Mia"]!
let bob = ages["Bob"] ?? 0
let tom = ages["Tom"]! «
print(mia + bob + tom)`,
      'There is no Tom, so the result is nil, and `!` crashes on nil. The `!` for Mia is luck and not safety.'),
  ],
  'sf-6': [
    prints(code`
struct Cart {
  var items: [String] = []
  mutating func add(_ item: String) { items.append(item) }
}
var a = Cart()
var b = a
b.add("Tea")
a.add("Milk")
a.add("Bread")
print(a.items.count, b.items.count)`,
      '2 1',
      'A struct is copied. From the second line on, the two carts have nothing in common.'),
    line('The compiler refuses this code. Which line is wrong?', code`
struct Counter {
  var count = 0
  func up() {
    count += 1 «
  }
  func show() -> String {
    "Count: \(count)"
  }
}`,
      'A method of a struct may change it only if it says so: `mutating func up()`.', { fails: true }),
  ],
  'sf-7': [
    prints(code`
let words = ["3", "x", "5"]
let a = words.compactMap { Int($0) }.map { $0 * 2 }
let b = words.map { Int($0) }
print(a, b.count)`,
      '[6, 10] 3',
      '`compactMap` throws the nil away. `map` keeps it, so b still has three elements.'),
    prints(code`
var count = 1
let live = { print(count) }
let fixed = { [count] in print(count) }
count = 5
live()
fixed()`,
      '5\n1',
      'A closure looks at the variable itself, when it runs. A capture list such as `[count]` copies the value when the closure is made.'),
  ],
  'sf-8': [
    prints(code`
final class Player { var score = 0 }
let a = Player()
let b = a
b.score = 10
let c = Player()
c.score = 10
print(a.score, a === b, a === c)`,
      '10 true false',
      'a and b are two names for one object. c has the same score, but it is another object.'),
    prints(code`
final class Address { var city = "Adelaide" }
struct Person {
  var name: String
  let address = Address()
}
let mia = Person(name: "Mia")
var tom = mia
tom.name = "Tom"
tom.address.city = "Perth"
print(mia.name, mia.address.city)`,
      'Mia Perth',
      'The struct is copied, but the class inside is only shared. Both people point to the same address.'),
  ],
  'sf-9': [
    prints(code`
protocol Animal { func name() -> String }
extension Animal {
  func name() -> String { "animal" }
  func sound() -> String { "hm" }
}
struct Cat: Animal {
  func name() -> String { "cat" }
  func sound() -> String { "meow" }
}
let pet: any Animal = Cat()
print(pet.name(), pet.sound())`,
      'cat hm',
      '`name` stands in the protocol, so Swift asks the cat. `sound` exists only in the extension, so Swift uses the type of the variable, and that is `Animal`.'),
    line('The compiler refuses this code. Which line is wrong?', code`
func biggest<T>(_ a: T, _ b: T) -> T {
  if a > b { return a } «
  return b
}
print(biggest(3, 5))
print(biggest("tea", "milk"))`,
      'T can be anything, and not everything can be compared. Write `<T: Comparable>`.', { fails: true }),
  ],
  'sf-10': [
    prints(code`
enum LoadError: Error { case empty }

func load(_ text: String) throws -> String {
  defer { print("done") }
  if text.isEmpty { throw LoadError.empty }
  print("loaded")
  return text
}
do {
  print(try load(""))
} catch {
  print("failed")
}`,
      'done\nfailed',
      '`defer` runs in every case when the function ends, also after an error. Then the `catch` has its turn.'),
    prints(code`
import Foundation

struct User: Decodable {
  let name: String
  let age: Int
}
let json = Data(#"{"name": "Mia", "city": "Perth"}"#.utf8)
let user = try? JSONDecoder().decode(User.self, from: json)
print(user?.name ?? "nobody")`,
      'nobody',
      'The extra city does no harm, but the age is missing and not optional. So the whole user fails, and `try?` hides the reason.'),
  ],
  'sf-11': [
    prints(code`
final class A {
  var b: B?
  deinit { print("A gone") }
}
final class B {
  var a: A?
  deinit { print("B gone") }
}
func run() {
  let a = A()
  let b = B()
  a.b = b
  b.a = a
}
run()
print("end")`,
      'end',
      'Each object holds the other one, so neither can go. One of them has to be `weak`.'),
    line('A Clock never disappears from memory. Which line is the reason?', code`
final class Clock {
  var ticks = 0
  var onTick: (() -> Void)?
  func start() {
    ticks = 0
    onTick = { self.ticks += 1 } «
  }
  deinit { print("gone") }
}`,
      'The clock holds the closure, and the closure holds the clock. Write `{ [weak self] in self?.ticks += 1 }`.'),
  ],
  'sf-12': [
    typed('After how many seconds does this print something?', code`
async let a = load(seconds: 2)
async let b = load(seconds: 3)
let c = await load(seconds: 1)
print(await a + b + c)`,
      ['3', '3 seconds'],
      '`async let` starts at once, so all three run at the same time. The slowest one decides.'),
    typed('There is one item left, and two people buy at the same moment. What is `stock` in the end?', code`
actor Shop {
  var stock = 1

  func buy() async -> Bool {
    guard stock > 0 else { return false }
    await pay() // takes a second
    stock -= 1
    return true
  }
}`,
      ['-1'],
      'An actor lets others in while it waits. Both check the stock before anybody has changed it. Lower it before the `await`.'),
    pick('What does `cancel()` change here?', code`
let task = Task {
  var sum = 0
  for i in 1...1_000_000_000 { sum += i }
  print(sum)
}
task.cancel()`,
      ['Nothing, the sum is printed', 'The loop stops at once', 'The task throws an error', 'The app crashes'],
      'Cancelling only sets a flag. The loop has to look at it, for example with `try Task.checkCancellation()`.'),
  ],
  'sf-13': [
    typed('How many problems does this test report?', code`
@Test func firstItem() throws {
  let items: [String] = []
  #expect(items.count == 1)
  let first = try #require(items.first)
  #expect(first == "Milk")
}`,
      ['2', 'two'],
      '`#expect` reports a problem and goes on. `#require` reports one and ends the test, so the last line never runs.'),
    typed('How many times does this test run?', code`
@Test(arguments: ["EUR", "AUD"], [1, 10, 100])
func formats(currency: String, amount: Int) {
  #expect(!format(amount, currency).isEmpty)
}`,
      ['6', 'six'],
      'Two lists give every combination: 2 times 3. Use `zip` if you want pairs.'),
    line('This test passes at nine and fails at three. Which line makes it depend on the time?', code`
@Test func greetsInTheMorning() {
  let name = "Mia"
  let greeting = greet(name, at: Date()) «
  #expect(greeting == "Good morning, Mia")
}`,
      '`Date()` is another moment in every run. Pass in a fixed date, and the result is always the same.'),
  ],
};
