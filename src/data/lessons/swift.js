import { q, fill } from './helpers.js';

const raw = String.raw;

export const SWIFT_LESSONS = [
  {
    id: 'sf-1', trackId: 'swift', tier: 'Beginner', minutes: 8,
    title: 'Constants, variables and types',
    summary: 'Store values with let and var, and see how Swift keeps track of what kind of value each one is.',
    read: [
      'A program works with values: a name, a price, a score. To use a value later you give it a name. Swift has two ways to do that. `let` makes a constant, which never changes after you set it. `var` makes a variable, which can change.',
      { h: 'Every value has a type', p: 'A type says what kind of value something is. Text is a `String`, a whole number is an `Int`, a decimal number is a `Double`, and true or false is a `Bool`. Swift usually works out the type from the value you write. This is called type inference.' },
      { h: 'Types never change', p: 'Once a variable holds an `Int`, it can only ever hold an `Int`. Putting text into it is an error, and Swift reports it before the app runs. That sounds strict, but it catches a large share of everyday mistakes for you.' },
      { h: 'Naming', p: 'Swift names start with a lowercase letter and join words with capitals: `highScore`, `userName`. Pick names that say what the value means. `daysLeft` is better than `d`.' },
    ],
    code: raw`let playerName = "Mia"     // String, never changes
var score = 0              // Int, can change
var speed = 1.5            // Double
let isMember: Bool = true  // type written out by hand

score = score + 10
score += 5                 // shorthand for the same idea

print("\(playerName) has \(score) points")
// Mia has 15 points`,
    notes: [
      ['let playerName', 'A constant. Trying to change it later is a compile error.'],
      ['let isMember: Bool', 'You can write the type after a colon. It is optional when Swift can infer it.'],
      ['score += 5', 'Adds 5 to the current value and stores the result back in score.'],
      ['\\(playerName)', 'String interpolation: puts a value inside text.'],
    ],
    keyPoints: ['Use `let` by default and switch to `var` only when the value has to change.', 'Swift infers types, but the type is fixed from then on.', '`print()` shows a value in the console, which is your first debugging tool.'],
    mistake: 'Writing `var` everywhere. Xcode warns when a `var` never changes, because `let` tells the next reader that the value is safe to rely on.',
    exercise: fill('Complete the code so that `city` can never change and `temperature` can.', raw`⟦let⟧ city = "Sydney"
⟦var⟧ temperature = 24

temperature ⟦+=⟧ 3
print("\(⟦city⟧): \(temperature)°")`, 'A constant uses let. To add and store in one step, combine + and =.'),
    questions: [
      q('Which keyword makes a value that can never be changed?', ['let', 'var', 'const'], '`let` declares a constant. `const` is JavaScript, not Swift.'),
      q('What type does Swift infer for `let price = 4.99`?', ['Double', 'Int', 'String'], 'A number with a decimal point is inferred as `Double`.'),
      q('What happens if you write `var age = 30` and then `age = "thirty"`?', ['The code does not compile', 'age becomes a String', 'The app crashes when it runs'], 'The type was fixed as `Int`, so the compiler rejects a String before the app can run.'),
    ],
  },
  {
    id: 'sf-2', trackId: 'swift', tier: 'Beginner', minutes: 9,
    title: 'Making decisions and repeating work',
    summary: 'Control what your program does with if, switch and for loops.',
    read: [
      'Programs become useful when they react. An `if` statement runs code only when a condition is true. A condition is anything that gives a `Bool`, such as `score > 50`.',
      { h: 'Comparing values', p: 'Use `==` for equal, `!=` for not equal, and `<`, `>`, `<=`, `>=` for order. Combine conditions with `&&` (and) and `||` (or). Remember that one `=` stores a value and two `==` compare values.' },
      { h: 'switch handles many cases', p: 'When one value has several possible answers, `switch` is easier to read than a chain of `if`s. Swift insists that you cover every possibility, so you either list them all or add a `default`.' },
      { h: 'Loops', p: 'A `for` loop repeats code once for each item. `1...5` is a range that includes 5, while `1..<5` stops at 4. Use `while` when you do not know in advance how many times to repeat.' },
    ],
    code: raw`let score = 82

switch score {
case 90...100: print("Excellent")
case 70..<90:  print("Good work")
case 50..<70:  print("Passed")
default:       print("Try again")
}
// Good work

for number in 1...5 {
  if number % 2 == 0 {
    print("\(number) is even")
  }
}
// 2 is even
// 4 is even`,
    notes: [
      ['case 70..<90', 'Matches 70 up to, but not including, 90.'],
      ['default', 'Catches everything not listed. Swift will not compile without full coverage.'],
      ['number % 2', 'The remainder after dividing by 2. A remainder of 0 means the number is even.'],
    ],
    keyPoints: ['`if` conditions must be a Bool. Swift does not treat 0 or empty text as false.', 'A Swift `switch` must cover every case, and it does not fall through to the next one.', '`...` includes the last number and `..<` leaves it out.'],
    mistake: 'Off-by-one loops. `0...items.count` runs one time too many and crashes when you use it as an array index. Use `0..<items.count`, or better, loop over the items directly.',
    exercise: fill('Print "Freezing" when the temperature is 0 or below, then count from 1 to 3.', raw`let temperature = -2

⟦if⟧ temperature ⟦<=⟧ 0 {
  print("Freezing")
} ⟦else⟧ {
  print("Not freezing")
}

for n ⟦in⟧ 1⟦...⟧3 {
  print(n)
}`, 'The range must include 3, so use the operator with three dots.'),
    questions: [
      q('How many times does `for i in 0..<4` run?', ['4', '5', '3'], 'It runs for 0, 1, 2 and 3. The `..<` operator leaves out the last number.'),
      q('Why does this fail: `switch age { case 0...17: print("Minor") }`?', ['It does not cover every possible Int', 'Ranges are not allowed in switch', 'It needs a break statement'], 'A `switch` must be exhaustive. Adding a `default` case fixes it.'),
      q('Which expression checks that `x` is between 1 and 10?', ['x >= 1 && x <= 10', 'x >= 1 || x <= 10', '1 < x < 10'], 'Both conditions must hold, so you need `&&`. With `||`, every number would pass.'),
    ],
  },
  {
    id: 'sf-3', trackId: 'swift', tier: 'Beginner', minutes: 9,
    title: 'Functions',
    summary: 'Package code under a name, give it inputs and get a result back.',
    read: [
      'A function is a named piece of code that you can run whenever you need it. Instead of copying five lines into three places, you write them once and call the function three times. If something needs fixing, you fix it once.',
      { h: 'Inputs and outputs', p: 'Inputs are called parameters and go in the parentheses, each with a type. The type after `->` is what the function gives back, and `return` sends that value to the caller. If the body is a single expression, you can leave out `return`.' },
      { h: 'Argument labels', p: 'Swift function calls read almost like sentences because arguments have labels. A parameter can have two names: one for the caller and one for use inside the function. In `func greet(to name: String)`, you call `greet(to: "Mia")` and use `name` inside. An underscore removes the label.' },
      { h: 'Default values', p: 'Give a parameter a default and callers can skip it. This keeps common calls short and still allows the special case.' },
    ],
    code: raw`func total(price: Double, quantity: Int = 1) -> Double {
  price * Double(quantity)
}

func greet(_ name: String, from city: String) -> String {
  return "Hello \(name) from \(city)"
}

print(total(price: 4.5))               // 4.5
print(total(price: 4.5, quantity: 3))  // 13.5
print(greet("Mia", from: "Perth"))     // Hello Mia from Perth`,
    notes: [
      ['quantity: Int = 1', 'A default value, so callers can leave this argument out.'],
      ['Double(quantity)', 'Swift never mixes Int and Double silently. You convert on purpose.'],
      ['_ name', 'The underscore means no label at the call site.'],
      ['from city', '`from` is what callers write. `city` is used inside.'],
    ],
    keyPoints: ['A function should do one job, and its name should say what that job is.', 'Parameters are constants. You cannot change them inside the function.', 'Labels make calls readable without looking up the function.'],
    mistake: 'Printing inside a function when you should return. A function that returns a value can be reused and tested. One that only prints cannot.',
    exercise: fill('Write a function that returns the area of a rectangle, then call it.', raw`⟦func⟧ area(width: Double, height: Double) ⟦->⟧ Double {
  ⟦return⟧ width * height
}

let room = area(⟦width⟧: 4, height: 3)
print(room) // 12.0`, 'The arrow before the return type is made of a minus and a greater-than sign.'),
    questions: [
      q('How do you call `func send(_ text: String, to person: String)`?', ['send("Hi", to: "Leo")', 'send(text: "Hi", person: "Leo")', 'send(_: "Hi", to person: "Leo")'], 'The underscore removes the first label, and `to` is the outside label of the second parameter.'),
      q('What does `-> Int` mean in a function declaration?', ['The function returns an Int', 'The function takes an Int', 'The function runs an Int number of times'], 'The type after the arrow is the return type.'),
      q('Why does `let x = 2.5 * count` fail when `count` is an Int?', ['Swift does not convert between number types automatically', 'A Double can only be multiplied by a constant', 'Only numbers declared with var can be multiplied'], 'Write `2.5 * Double(count)`. Explicit conversion prevents surprise rounding.'),
    ],
  },
  {
    id: 'sf-4', trackId: 'swift', tier: 'Beginner', minutes: 9,
    title: 'Arrays, dictionaries and sets',
    summary: 'Keep groups of values together and pick the right collection for the job.',
    read: [
      'Most apps deal with lists: messages, songs, products. Swift has three main collections, and choosing between them is mostly about how you want to look things up.',
      { h: 'Array: an ordered list', p: 'An array keeps items in order and allows duplicates. You read an item by position, starting from 0. Asking for a position that does not exist crashes the app, so check `isEmpty` or use `first` and `last`.' },
      { h: 'Dictionary: look up by key', p: 'A dictionary pairs each key with a value, like a phone book. Reading a key gives an optional, because the key might not be there. You will learn about optionals in the next lesson.' },
      { h: 'Set: unique items', p: 'A set stores each value at most once and has no order. Checking whether a set contains something is very fast, even with thousands of items.' },
    ],
    code: raw`var tasks = ["Read", "Code"]
tasks.append("Quiz")
print(tasks[0], tasks.count)     // Read 3

var stock = ["apple": 4, "pear": 0]
stock["kiwi"] = 12
print(stock["pear"] ?? 0)        // 0

let tags: Set = ["swift", "ios", "swift"]
print(tags.count)                // 2

for (fruit, amount) in stock.sorted(by: { $0.key < $1.key }) {
  print(fruit, amount)
}`,
    notes: [
      ['tasks[0]', 'The first item. Positions start at 0.'],
      ['stock["pear"] ?? 0', 'Reads the value, or uses 0 if the key is missing.'],
      ['let tags: Set', 'You must write Set. Without it Swift makes an array.'],
      ['sorted', 'Dictionaries have no order, so sort them before showing them.'],
    ],
    keyPoints: ['Need order? Use an array. Look up by name? A dictionary. Only unique values? A set.', 'A collection made with `let` cannot be changed at all.', 'All items in a collection share the same type.'],
    mistake: 'Reading `items[0]` from an empty array. This crashes the app. `items.first` gives you a safe optional instead.',
    exercise: fill('Add a song, then store and read a play count.', raw`var playlist = ["Intro", "Sunrise"]
playlist.⟦append⟧("Finale")

var plays: [String: ⟦Int⟧] = [:]
plays[⟦"Finale"⟧] = 7

print(playlist.⟦count⟧)             // 3
print(plays["Finale"] ⟦??⟧ 0)       // 7`, 'The dictionary stores whole numbers. The last blank gives a fallback for a missing key.'),
    questions: [
      q('Which collection is best for checking quickly whether a username is already taken?', ['Set', 'Array', 'String'], 'A set checks membership in roughly constant time. An array has to look through every item.'),
      q('What is `names[1]` for `let names = ["Ana", "Ben", "Cho"]`?', ['"Ben"', '"Ana"', '"Cho"'], 'Positions start at 0, so 1 is the second item.'),
      q('What does reading a missing key from a dictionary give you?', ['nil', 'A crash', 'An empty string'], 'Dictionary lookups return an optional, which is `nil` when the key is absent.'),
    ],
  },
  {
    id: 'sf-5', trackId: 'swift', tier: 'Beginner', minutes: 10,
    title: 'Optionals',
    summary: 'Handle values that might be missing, without crashes.',
    read: [
      'Sometimes there is no value. A user may not have a middle name, and the text "abc" cannot become a number. In many languages, using a missing value crashes the program. Swift puts the possibility into the type, so you cannot forget it.',
      { h: 'What the question mark means', p: '`String?` is an optional String. Picture a box that either holds a String or is empty. An empty box is `nil`. You cannot use the box as if it were a String. You have to open it first, which is called unwrapping.' },
      { h: 'Unwrapping safely', p: '`if let` opens the box and runs the code only if something is inside. `guard let` does the opposite: it leaves the function early when the value is missing, so the rest of the function stays flat and readable. `??` supplies a fallback.' },
      { h: 'Optional chaining', p: '`user?.address?.city` reads through several optionals. If any step is nil, the whole result is nil and nothing crashes.' },
    ],
    code: raw`let input = "42"
let number = Int(input)        // Int? because the text may not be a number

if let number {
  print("Got \(number)")       // Got 42
}

func welcome(_ name: String?) -> String {
  guard let name, !name.isEmpty else {
    return "Welcome, guest"
  }
  return "Welcome, \(name)"
}

print(welcome(nil))            // Welcome, guest
print(Int("abc") ?? 0)         // 0`,
    notes: [
      ['Int(input)', 'Returns nil when the text is not a whole number.'],
      ['if let number', 'Short for `if let number = number`. Inside, number is a plain Int.'],
      ['guard let name', 'After the guard, name is a normal String for the rest of the function.'],
    ],
    keyPoints: ['A `?` after a type means the value can be `nil`.', 'Use `if let` for a small branch and `guard let` to leave early.', '`!` force-unwraps and crashes when the value is nil. Avoid it in real code.'],
    mistake: 'Adding `!` to silence a compiler error. The error was pointing at a real case you have not handled, and the `!` turns it into a crash for your users.',
    exercise: fill('Return the length of a nickname, or 0 when there is none.', raw`func length(of nickname: String⟦?⟧) -> Int {
  ⟦guard⟧ let nickname ⟦else⟧ {
    return 0
  }
  return nickname.count
}

let age = Int("abc") ⟦??⟧ 18`, 'The statement that leaves a function early starts with g and always needs an else.'),
    questions: [
      q('What does `Int("hello")` return?', ['nil', '0', 'It crashes'], 'The conversion can fail, so it returns `Int?`, and here that is `nil`.'),
      q('What is the result of `let name: String? = nil; name ?? "Guest"`?', ['"Guest"', 'nil', 'An error'], '`??` uses the value on the right when the optional is empty.'),
      q('When is `guard let` a better choice than `if let`?', ['When the rest of the function needs the unwrapped value', 'When the app should stop if the value is missing', 'When you already know that the value is never nil'], 'After a `guard let`, the value stays available and the main code is not nested.'),
    ],
  },
  {
    id: 'sf-6', trackId: 'swift', tier: 'Intermediate', minutes: 10,
    title: 'Structs and enums',
    summary: 'Model your own types: a struct for things with properties, an enum for a fixed set of choices.',
    read: [
      'So far you have used types that come with Swift. Real programs need their own: a `Task`, a `Song`, a `Payment`. A struct groups related values and the functions that work on them into one type.',
      { h: 'Structs are copied', p: 'When you assign a struct to a new variable, you get an independent copy. Changing one does not affect the other. This is called value semantics, and it makes code easier to reason about because nothing changes behind your back.' },
      { h: 'Mutating methods', p: 'A function inside a type is called a method. A struct method that changes its own properties must be marked `mutating`. It also only works on a `var`, never on a `let`.' },
      { h: 'Enums', p: 'An enum lists every state something can be in. Unlike a String, it cannot hold a typo. Cases can also carry data, so `.failed(reason: String)` keeps the reason together with the state it belongs to.' },
    ],
    code: raw`enum Status {
  case todo
  case done(on: String)
}

struct TaskItem {
  let title: String
  var status: Status = .todo

  var label: String {
    switch status {
    case .todo: "\(title) is waiting"
    case .done(let day): "\(title) finished \(day)"
    }
  }

  mutating func finish(on day: String) {
    status = .done(on: day)
  }
}

var first = TaskItem(title: "Read")
var copy = first
copy.finish(on: "Monday")
print(first.label)   // Read is waiting
print(copy.label)    // Read finished Monday`,
    notes: [
      ['case done(on: String)', 'An associated value. The day only exists when the task is done.'],
      ['var label', 'A computed property. It is worked out each time you read it.'],
      ['mutating func', 'Required because this method changes the struct.'],
      ['var copy = first', 'A separate copy, so finishing it leaves `first` alone.'],
    ],
    keyPoints: ['Start with a struct. Move to a class only when you need shared identity.', 'Swift writes an initializer for each struct for you.', 'Enums with associated values make impossible states impossible to write.'],
    mistake: 'Using several Bools for one state, such as `isLoading`, `isDone` and `hasFailed`. They can contradict each other. One enum cannot.',
    exercise: fill('Finish this counter type.', raw`⟦struct⟧ Counter {
  var value = 0

  ⟦mutating⟧ func increase() {
    value += 1
  }
}

⟦enum⟧ Direction {
  ⟦case⟧ up, down
}

⟦var⟧ counter = Counter()
counter.increase()`, 'The counter changes after it is created, so it cannot be a constant.'),
    questions: [
      q('`var a = Point(x: 1); var b = a; b.x = 5`. Point is a struct. What is `a.x`?', ['1', '5', 'nil'], 'Assigning a struct makes a copy, so changing `b` does not affect `a`.'),
      q('Why must a struct method that changes a property be `mutating`?', ['It tells Swift and the reader that calling it changes the value', 'It makes the method faster', 'It allows it to run on a background thread'], 'Swift then stops you from calling it on a constant.'),
      q('What is an associated value?', ['Extra data stored with an enum case', 'A property shared by all structs', 'The position of a case in the list'], 'For example, `.failed(reason: "Offline")` keeps the reason together with the case.'),
    ],
  },
  {
    id: 'sf-7', trackId: 'swift', tier: 'Intermediate', minutes: 9,
    title: 'Closures',
    summary: 'Pass functions around as values, and transform collections with map, filter and reduce.',
    read: [
      'A closure is a function without a name that you can store in a variable or hand to another function. You have already met one: the rule you gave to `sorted(by:)`.',
      { h: 'From long to short', p: 'The full form is `{ (n: Int) -> Int in return n * 2 }`. Swift can infer the types, so you may write `{ n in n * 2 }`, or even `{ $0 * 2 }`, where `$0` is the first argument. Use the short form only when it stays easy to read.' },
      { h: 'map, filter and reduce', p: '`map` changes every item, `filter` keeps the items that pass a test, and `reduce` combines everything into one value. They say what you want instead of how to loop, and they never change the original array.' },
      { h: 'Capturing', p: 'A closure can use variables from the place it was created. It keeps them alive for as long as the closure exists. That is handy, and it is also how memory leaks start, which you will study in the lesson on memory.' },
    ],
    code: raw`let prices = [12.0, 5.5, 30.0, 8.0]

let cheap = prices.filter { $0 < 10 }
let labels = cheap.map { price in "$\(price)" }
let sum = prices.reduce(0) { total, price in total + price }

print(labels)  // ["$5.5", "$8.0"]
print(sum)     // 55.5

func repeatTask(times: Int, action: (Int) -> Void) {
  for i in 1...times { action(i) }
}

repeatTask(times: 2) { round in
  print("Round \(round)")
}`,
    notes: [
      ['$0 < 10', '`$0` is the item being tested.'],
      ['reduce(0)', 'Starts at 0 and adds each price to the running total.'],
      ['(Int) -> Void', 'The type of a function that takes an Int and returns nothing.'],
      ['repeatTask(times: 2) {', 'Trailing closure syntax. SwiftUI uses this everywhere.'],
    ],
    keyPoints: ['When a closure is the last argument, write it after the parentheses.', '`compactMap` works like `map` but throws away nil results.', 'Name the parameter when `$0` would make the reader stop and think.'],
    mistake: 'Chaining many closures full of `$0`. If you cannot read it aloud, split it into named steps.',
    exercise: fill('Get the names of adults in upper case, then add up all ages.', raw`let people = [("Ana", 34), ("Ben", 12), ("Cho", 21)]

let adults = people
  .⟦filter⟧ { $0.1 >= 18 }
  .⟦map⟧ { ⟦$0⟧.0.uppercased() }

let ages = people.⟦reduce⟧(0) { total, person ⟦in⟧ total + person.1 }`, 'First keep some items, then change each one. The last one combines everything into a single value.'),
    questions: [
      q('What is `[1, 2, 3].map { $0 * 10 }`?', ['[10, 20, 30]', '60', '[1, 2, 3]'], '`map` returns a new array with every item changed.'),
      q('What does `["1", "x", "3"].compactMap { Int($0) }` return?', ['[1, 3]', '[1, nil, 3]', 'An error'], '`compactMap` unwraps the results and drops the nils.'),
      q('What does the type `(String) -> Bool` describe?', ['A function that takes a String and returns a Bool', 'A String that can become a Bool', 'A tuple of a String and a Bool'], 'Functions have types too, which is why you can pass them as arguments.'),
    ],
  },
  {
    id: 'sf-8', trackId: 'swift', tier: 'Intermediate', minutes: 9,
    title: 'Classes and identity',
    summary: 'Know what a class adds, and when sharing one object is what you want.',
    read: [
      'A class looks much like a struct, with one big difference: it is a reference type. Assigning a class instance does not copy it. Both variables point to the same object, so a change through one is visible through the other.',
      { h: 'When sharing is right', p: 'Use a class when several parts of the app must see the same changing thing: a player that is currently playing, or a store of data that many screens show. In SwiftUI these are usually classes marked `@Observable`.' },
      { h: 'Initializers', p: 'A struct gets an initializer for all of its properties for free, but a class does not. Unless every property has a default value, you write `init` yourself. Every property needs a value before `init` ends.' },
      { h: 'Inheritance', p: 'A class can inherit from another and `override` its methods. Swift developers use this sparingly and prefer protocols. Mark classes `final` unless you mean for others to subclass them.' },
    ],
    code: raw`final class Player {
  let name: String
  private(set) var volume = 5

  init(name: String) {
    self.name = name
  }

  func louder() {
    volume = min(volume + 1, 10)
  }
}

let kitchen = Player(name: "Kitchen")
let sameSpeaker = kitchen
sameSpeaker.louder()

print(kitchen.volume)            // 6
print(kitchen === sameSpeaker)   // true`,
    notes: [
      ['final class', 'No other class can inherit from this one.'],
      ['private(set)', 'Anyone can read volume, but only Player can change it.'],
      ['let sameSpeaker = kitchen', 'No copy. Both names refer to one object.'],
      ['===', 'Checks whether two references are the same object.'],
    ],
    keyPoints: ['Struct: a value that is copied. Class: an object that is shared.', '`let` on a class instance fixes the reference, but its `var` properties can still change.', '`===` compares identity and `==` compares value.'],
    mistake: 'Choosing a class out of habit from other languages. Shared objects that anyone can change are the source of many hard bugs.',
    exercise: fill('Finish the class so its balance can be read but not changed from outside.', raw`final ⟦class⟧ Account {
  ⟦private(set)⟧ var balance: Int

  ⟦init⟧(balance: Int) {
    ⟦self⟧.balance = balance
  }

  func deposit(_ amount: Int) {
    balance += amount
  }
}`, 'The access level that limits only writing is private with something in parentheses.'),
    questions: [
      q('`let a = Dog(); let b = a; b.name = "Rex"`. Dog is a class. What is `a.name`?', ['"Rex"', 'The original name', 'An error, because a is a let'], 'Both names point to the same object, and `let` only fixes the reference.'),
      q('Which is the better model for a money amount with a currency?', ['A struct, because two equal amounts are interchangeable', 'A class, because money changes', 'A class, because it has two properties'], 'Values without identity belong in structs.'),
      q('What does `final` do on a class?', ['Prevents other classes from inheriting from it', 'Makes all properties constant', 'Stops it from being copied'], 'It states your intent and lets the compiler optimise method calls.'),
    ],
  },
  {
    id: 'sf-9', trackId: 'swift', tier: 'Advanced', minutes: 11,
    title: 'Protocols, extensions and generics',
    summary: 'Write code that works with many types and still gets checked by the compiler.',
    read: [
      'A protocol is a list of requirements: any type that adopts it promises to have certain properties and methods. Code can then work with the promise and ignore which exact type it has. `Hashable`, `Codable` and SwiftUI\'s `View` are all protocols.',
      { h: 'Extensions', p: 'An extension adds methods or computed properties to a type, even one you did not write. A protocol extension gives a default implementation to every type that adopts the protocol.' },
      { h: 'Generics', p: 'A generic function has a placeholder type, usually called `T`. `func largest<T: Comparable>(_ items: [T]) -> T?` works for numbers, text and dates. The part after the colon is a constraint, so the compiler knows that `T` can be compared.' },
      { h: 'some and any', p: '`some Shape` means one specific type that the compiler knows, even if you do not name it. `any Shape` is a box that can hold different types at run time. Prefer `some`, and use `any` when you really need a mixed collection.' },
    ],
    code: raw`import Foundation

protocol Priced {
  var price: Double { get }
}

extension Priced {
  var priceLabel: String { "$" + String(format: "%.2f", price) }
}

struct Book: Priced { let title: String; let price: Double }
struct Ticket: Priced { let price: Double }

func cheapest<T: Priced>(_ items: [T]) -> T? {
  items.min { $0.price < $1.price }
}

let books = [Book(title: "Swift", price: 40), Book(title: "Git", price: 25)]
print(cheapest(books)?.title ?? "None")  // Git

let basket: [any Priced] = [books[0], Ticket(price: 12)]
print(basket.map { $0.priceLabel })          // ["$40.00", "$12.00"]`,
    notes: [
      ['{ get }', 'The adopting type must at least let you read price.'],
      ['extension Priced', 'Every Priced type now has priceLabel for free.'],
      ['<T: Priced>', 'T can be any type, as long as it is Priced.'],
      ['[any Priced]', 'A list that mixes different Priced types.'],
    ],
    keyPoints: ['Depend on a protocol where you want to swap parts, for example a fake network layer in tests.', 'Generics keep full type information, so `cheapest(books)` returns a `Book`.', '`some` is one hidden type and `any` is a box for many.'],
    mistake: 'Creating a protocol for a single type "just in case". Add it when a second type, or a test, needs it.',
    exercise: fill('Write a generic function that works for any comparable type.', raw`func largest<⟦T⟧: ⟦Comparable⟧>(_ items: [T]) -> T? {
  items.max()
}

⟦protocol⟧ Named {
  var name: String { ⟦get⟧ }
}

⟦extension⟧ Named {
  var greeting: String { "Hi, " + name }
}`, 'The constraint is the standard protocol for types that support < and >.'),
    questions: [
      q('What does the constraint in `func sort<T: Comparable>` guarantee?', ['Values of type T can be compared with <', 'Values of type T are always numbers', 'Values of type T are class instances'], 'Constraints tell the compiler which operations are safe to use on the placeholder type.'),
      q('How do you give every type that adopts a protocol a default method?', ['Write it in an extension of the protocol', 'Write the body inside the protocol', 'Mark the protocol as default'], 'A protocol lists requirements. Default implementations live in a protocol extension.'),
      q('When do you need `[any Shape]` instead of `[some Shape]`?', ['When one array holds different concrete shapes', 'When the array is empty', 'When the shapes are all circles'], '`some` stands for one single type, so a mixed list needs `any`.'),
    ],
  },
  {
    id: 'sf-10', trackId: 'swift', tier: 'Advanced', minutes: 10,
    title: 'Errors and JSON',
    summary: 'Report failures with throws, and turn JSON into Swift types with Codable.',
    read: [
      'Some work can fail for good reasons: there is no connection, a file is missing, or the input is wrong. In Swift, a function that can fail is marked `throws`, and every call to it is marked `try`. You can see each risky line at a glance.',
      { h: 'Catching errors', p: 'Put `try` calls inside `do` and handle problems in `catch`. Define your own errors as an enum so that callers can react to each one. `try?` turns a failure into nil, which is fine when you do not care why it failed.' },
      { h: 'Codable', p: 'Servers send data as JSON text. When your struct conforms to `Codable`, `JSONDecoder` fills it in for you. Property names must match the JSON keys, or you map them with `CodingKeys`. If a field may be missing, make the property optional.' },
    ],
    code: raw`import Foundation

struct Course: Codable {
  let title: String
  let lessonCount: Int

  enum CodingKeys: String, CodingKey {
    case title
    case lessonCount = "lesson_count"
  }
}

enum CourseError: Error { case empty }

func parseCourses(_ json: String) throws -> [Course] {
  let list = try JSONDecoder().decode([Course].self, from: Data(json.utf8))
  guard !list.isEmpty else { throw CourseError.empty }
  return list
}

do {
  let courses = try parseCourses(#"[{"title": "Swift", "lesson_count": 13}]"#)
  print(courses[0].title)            // Swift
} catch CourseError.empty {
  print("No courses yet")
} catch {
  print("Could not read courses: \(error)")
}`,
    notes: [
      ['case lessonCount = "lesson_count"', 'Connects the Swift name to the JSON key.'],
      ['[Course].self', 'Tells the decoder which type to build.'],
      ['throw CourseError.empty', 'Stops the function and hands the error to the caller.'],
      ['catch {', 'The last catch handles everything else. `error` is available inside.'],
    ],
    keyPoints: ['Throw when the caller can do something about it. Return an optional when "nothing found" is a normal answer.', 'Always end with a general `catch`, so new errors are not lost.', 'Print the whole decoding error while developing. It names the exact key that failed.'],
    mistake: 'Using `try!` on network data. The first time the server changes a field, every user\'s app crashes.',
    exercise: fill('Handle a function that can fail.', raw`enum LoginError: ⟦Error⟧ { case wrongPassword }

func login(password: String) ⟦throws⟧ -> String {
  guard password == "swordfish" else {
    ⟦throw⟧ LoginError.wrongPassword
  }
  return "Welcome"
}

⟦do⟧ {
  print(⟦try⟧ login(password: "1234"))
} ⟦catch⟧ {
  print("Login failed")
}`, 'The declaration says throws. The line that raises the error says throw.'),
    questions: [
      q('What does `try? loadProfile()` give you when the function throws?', ['nil', 'The error', 'A crash'], '`try?` converts the result into an optional and drops the error details.'),
      q('JSON has the key `user_name` and your property is `userName`. What do you need?', ['A CodingKeys mapping or a key decoding strategy', 'An optional property, so the key can be missing', 'A class, because structs need matching names'], 'You can also set `keyDecodingStrategy = .convertFromSnakeCase` on the decoder.'),
      q('How should you model a JSON field that is sometimes missing?', ['As an optional property', 'With try!', 'As an empty string in the JSON'], 'Decoding a missing key into a non-optional property throws an error.'),
    ],
  },
  {
    id: 'sf-11', trackId: 'swift', tier: 'Advanced', minutes: 10,
    title: 'Memory and reference cycles',
    summary: 'See how Swift frees memory, and stop two objects from keeping each other alive forever.',
    read: [
      'Swift counts how many strong references point to each class instance. When the count reaches zero, the object is freed immediately. This is Automatic Reference Counting, or ARC. Structs and enums are copied, so they do not take part in it.',
      { h: 'The cycle problem', p: 'If object A holds B, and B holds A, both counts stay at one or more forever. Nothing else in the app can reach them, but the memory is never returned. This is a reference cycle, and it is the most common leak in Swift apps.' },
      { h: 'weak and unowned', p: 'Make one direction `weak`. A weak reference does not add to the count and becomes nil when the object goes away, so it is always an optional `var`. `unowned` also does not count, but it crashes if you use it after the object is gone. Choose `weak` when unsure.' },
      { h: 'Closures capture strongly', p: 'If an object stores a closure, and that closure uses `self`, you have a cycle. Break it with a capture list: `{ [weak self] in ... }`. Closures that run once and are thrown away do not cause a lasting cycle.' },
    ],
    code: raw`final class Ticker {
  var onTick: (() -> Void)?
}

final class Workout {
  let ticker = Ticker()
  var seconds = 0

  func start() {
    ticker.onTick = { [weak self] in
      guard let self else { return }
      seconds += 1
    }
  }

  deinit { print("Workout freed") }
}

var workout: Workout? = Workout()
workout?.start()
workout?.ticker.onTick?()
workout = nil      // Workout freed`,
    notes: [
      ['[weak self]', 'The closure no longer keeps the workout alive.'],
      ['guard let self', 'Makes self strong again, but only while the closure runs.'],
      ['deinit', 'Runs just before the object is freed. Useful for checking for leaks.'],
      ['workout = nil', 'The last strong reference is gone, so ARC frees it at once.'],
    ],
    keyPoints: ['Parent holds child strongly, and child refers to parent weakly.', 'Only classes, actors and closures can form cycles.', 'If `deinit` never prints, use the Memory Graph debugger in Xcode to find who is holding on.'],
    mistake: 'Adding `[weak self]` to every closure without thinking. In a `map` or `sorted` closure it is noise, because the closure is gone as soon as the call ends.',
    exercise: fill('Break the cycle between a person and their apartment, and between a view model and its closure.', raw`final class Apartment {
  ⟦weak⟧ ⟦var⟧ tenant: Person?
}

final class SearchModel {
  var onChange: (() -> Void)?
  func bind() {
    onChange = { [⟦weak⟧ ⟦self⟧] in
      self⟦?⟧.reload()
    }
  }
  func reload() {}
}`, 'A weak reference can turn into nil, so it can never be a constant.'),
    questions: [
      q('When does ARC free a class instance?', ['When its last strong reference goes away', 'When the garbage collector next runs', 'When the function that made it ends'], 'Swift has no garbage collector that runs in the background. ARC frees objects as soon as the count reaches zero.'),
      q('Why must a `weak` property be an optional `var`?', ['It becomes nil when the object is freed', 'Weak properties are slower', 'Weak properties are always private'], 'ARC sets the reference to nil for you, so it needs to be changeable and optional.'),
      q('Which of these creates a reference cycle?', ['An object stores a closure that uses self strongly', 'A struct contains another struct', 'An array is passed to a function'], 'The object owns the closure and the closure owns the object. Capture `[weak self]` to break it.'),
    ],
  },
  {
    id: 'sf-12', trackId: 'swift', tier: 'Pro', minutes: 12,
    title: 'Async, await and actors',
    summary: 'Do slow work without freezing the app, run jobs in parallel and protect shared data.',
    read: [
      'Loading from the network takes time. If the main thread waits, the app freezes. An `async` function can pause while it waits and let other work run. `await` marks each spot where that pause may happen.',
      { h: 'One after another, or together', p: 'Two `await` lines run in order. If the second does not depend on the first, start both with `async let` and wait for them together. For a changing number of jobs, use a task group. This is structured concurrency: child tasks cannot outlive the scope that started them, and cancelling the parent cancels them all.' },
      { h: 'Actors', p: 'If two tasks change the same variable at once, you get a data race and unpredictable results. An `actor` is like a class that lets only one task touch its state at a time. Code outside it must use `await`.' },
      { h: 'State can change across an await', p: 'While an actor method is paused, other calls may run on the same actor. Anything you checked before the `await` may no longer be true afterwards. This is called reentrancy. Check again after waiting, or change the state before you wait.' },
    ],
    code: raw`struct Profile: Sendable { let name: String }

func loadProfile() async throws -> Profile {
  try await Task.sleep(for: .seconds(1))
  return Profile(name: "Mia")
}

func loadBadges() async throws -> [String] {
  try await Task.sleep(for: .seconds(1))
  return ["Swift", "Git"]
}

actor VisitCounter {
  private var visits: [String: Int] = [:]
  func record(_ name: String) -> Int {
    let count = visits[name, default: 0] + 1
    visits[name] = count
    return count
  }
}

func openHome(counter: VisitCounter) async throws -> String {
  async let profile = loadProfile()
  async let badges = loadBadges()
  let (user, earned) = try await (profile, badges)  // about 1 second, not 2

  let count = await counter.record(user.name)
  return "\(user.name): \(earned.count) badges, visit \(count)"
}`,
    notes: [
      ['async let', 'Starts the work straight away and lets the next line run.'],
      ['try await (profile, badges)', 'Waits for both. If one throws, the other is cancelled.'],
      ['actor VisitCounter', 'Only one task at a time can read or change visits.'],
      ['await counter.record', 'Calls into an actor from outside need await.'],
    ],
    keyPoints: ['`await` pauses the function, not the thread.', 'Cancellation is cooperative. Long loops should call `Task.checkCancellation()`.', 'Types that cross between tasks must be `Sendable`. Structs with Sendable properties usually are.'],
    mistake: 'Awaiting independent requests one by one. Three one-second calls take three seconds in a row, but about one second with `async let`.',
    exercise: fill('Load two things at the same time and protect a shared total.', raw`⟦actor⟧ Total {
  private var value = 0
  func add(_ n: Int) { value += n }
}

func refresh(total: Total) ⟦async⟧ throws {
  async ⟦let⟧ news = loadNews()
  async let mail = loadMail()
  let (a, b) = try ⟦await⟧ (news, mail)
  ⟦await⟧ total.add(a.count + b.count)
}`, 'The type that protects its own state from data races is neither a struct nor a class.'),
    questions: [
      q('What does `await` mark?', ['A point where the function may pause and let other work run', 'A point where a new thread is created for the function', 'A line that has to run on the main thread'], 'The thread is free to do other things while the function is suspended.'),
      q('Two independent requests take 2 seconds each. How long do they take with `async let`?', ['About 2 seconds', 'About 4 seconds', 'About 1 second'], 'Both start immediately, so the total is the time of the slowest one.'),
      q('What must you do after an `await` inside an actor method?', ['Check again any state you relied on before it', 'Unlock the actor so that others can use it', 'Start a new task for the rest of the method'], 'Actors are reentrant, so other calls may have changed the state while you waited.'),
    ],
    challenge: 'Write an actor that caches downloads by URL. When two callers ask for the same URL at once, make sure only one download starts and both get its result.',
  },
  {
    id: 'sf-13', trackId: 'swift', tier: 'Pro', minutes: 11,
    title: 'Testing with Swift Testing',
    summary: 'Prove your code works, keep it working and design it so it can be tested.',
    read: [
      'Professional developers do not check everything by hand after every change. They write tests: small functions that run your code and compare the result with what you expect. Run them all with Command-U in Xcode, and a broken feature shows up in seconds.',
      { h: 'Swift Testing', p: 'Mark a function with `@Test` and check results with `#expect`. When a check fails, you see the values on both sides. `#require` stops the test if a value is missing, which is useful before you go on to use it. You will still see the older XCTest in many projects, and it is needed for UI tests.' },
      { h: 'Many inputs, one test', p: 'Pass `arguments:` to run the same test with different inputs. Each input is reported separately, so you see exactly which one failed.' },
      { h: 'Make code testable', p: 'Code that creates its own network client or reads the current date inside is hard to test. Pass these in from outside, which is called dependency injection. In tests you pass a fake that answers at once and always says the same thing.' },
    ],
    code: raw`import Testing

struct PasswordRule {
  func isStrong(_ text: String) -> Bool {
    text.count >= 8 && text.contains(where: \.isNumber)
  }
}

protocol TimeSource { var hour: Int { get } }
struct FakeClock: TimeSource { let hour: Int }

func greeting(clock: some TimeSource) -> String {
  clock.hour < 12 ? "Good morning" : "Hello"
}

@Test("Weak passwords are rejected", arguments: ["short1", "nonumbers", ""])
func rejectsWeak(password: String) {
  #expect(!PasswordRule().isStrong(password))
}

@Test func greetsInTheMorning() {
  #expect(greeting(clock: FakeClock(hour: 9)) == "Good morning")
}`,
    notes: [
      ['arguments:', 'Runs the test three times, once per password.'],
      ['#expect', 'Records a failure and carries on with the rest of the test.'],
      ['FakeClock', 'The test decides what time it is, so the result never depends on when you run it.'],
    ],
    keyPoints: ['Test behaviour that users would notice, not private details.', 'Every fixed bug deserves a test that would have caught it.', 'Good tests are fast, independent and give the same answer every time.'],
    mistake: 'Testing against the real network. Those tests are slow and fail when the wifi does. Put the network behind a protocol and use a fake.',
    exercise: fill('Write a test for a function that adds a discount.', raw`import ⟦Testing⟧

func discounted(_ price: Int) -> Int { price > 100 ? price - 10 : price }

⟦@Test⟧(⟦arguments⟧: [50, 100])
func smallOrdersPayFullPrice(price: Int) {
  ⟦#expect⟧(discounted(price) ⟦==⟧ price)
}`, 'The macro that checks a result starts with a hash sign.'),
    questions: [
      q('What is the difference between `#expect` and `#require`?', ['#require stops the test when it fails, #expect continues', '#expect is only for numbers', '#require is the old name for #expect'], 'Use `try #require(value)` to unwrap something the rest of the test needs.'),
      q('Why pass a clock into a function instead of reading the date inside it?', ['Tests can then control the time', 'It makes the app faster', 'Swift does not allow dates in functions'], 'Injected dependencies make results predictable.'),
      q('Which test gives you the most value?', ['One that checks a rule users rely on', 'One that checks the name of a private variable', 'One that repeats the implementation line by line'], 'Tests tied to private details break whenever you tidy up, even if nothing is wrong.'),
    ],
    challenge: 'Take a function that downloads and parses data. Put the network behind a protocol, then write tests for success, a server error and broken JSON.',
  },
];
