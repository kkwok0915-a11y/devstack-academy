import { code, line, pick, typed } from './kinds.js';

export const SWIFTUI_EXAM = {
  'sw-1': [
    pick('What is yellow?', code`
Text("Hi")
  .background(.yellow)
  .padding(20)
  .border(.black)`,
      ['Only the area behind the text', 'Everything up to the border', 'Only the padding', 'The text itself'],
      'Modifiers work from top to bottom. The background comes before the padding, so it covers only the text.'),
    typed('How many points are between the text and its border?', code`
Text("Hi")
  .padding(10)
  .padding(5)
  .border(.black)
  .padding(20)`,
      ['15', '15 points'],
      'Each padding adds to the one before. The last 20 are outside of the border.'),
    pick('Where does B appear on the screen?', code`
HStack {
  Spacer()
  Text("A")
  Spacer()
  Text("B")
}`,
      ['At the right edge', 'In the middle', 'Right next to A', 'At the left edge'],
      'The two spacers share the free space. After B there is none, so B touches the edge, and A lands in the middle.'),
  ],
  'sw-2': [
    line('The button does not compile. Which line has to change?', code`
struct CounterView: View {
  let step = 1
  private var count = 0 «
  var body: some View {
    Button("Count: \(count)") { count += step }
  }
}`,
      'A view is a struct, and its normal properties cannot change. With `@State`, SwiftUI keeps the value and draws the view again.'),
    typed('Somebody replaces Mia with Tom in the text field. What does the `Text` show?', code`
struct NameField: View {
  @State var name: String
  var body: some View { TextField("Name", text: $name) }
}

struct Profile: View {
  @State private var name = "Mia"
  var body: some View {
    VStack {
      Text(name)
      NameField(name: name)
    }
  }
}`,
      'Mia',
      '`@State` in the child makes a second copy. For one shared value, the child needs `@Binding`, and the parent passes `$name`.'),
    line('The compiler refuses one line. Which one?', code`
struct Settings: View {
  @State private var isOn = false
  var body: some View {
    VStack {
      Text(isOn ? "On" : "Off")
      Toggle("Sound", isOn: isOn) «
      Button("Reset") { isOn = false }
    }
  }
}`,
      'The switch has to change the value, so it needs a binding: `$isOn`. Reading works without the $.'),
  ],
  'sw-3': [
    pick('Somebody changes `cart.note`. Does SwiftUI draw the Badge again?', code`
@Observable final class Cart {
  var items: [String] = []
  var note = ""
}

struct Badge: View {
  let cart: Cart
  var body: some View { Text("\(cart.items.count)") }
}`,
      ['No, body does not read note', 'No, cart is a constant', 'Yes, the cart has changed', 'Yes, but without an effect'],
      'SwiftUI remembers which properties `body` has read. Here, this is only `items`.'),
    line('The cart is empty again each time the parent draws this view. Which line is the reason?', code`
struct ShopView: View {
  let cart = Cart() «
  @State private var search = ""

  var body: some View {
    TextField("Search", text: $search)
    Text("\(cart.items.count) items")
  }
}`,
      'SwiftUI makes the struct again and again, and each time with a new cart. `@State private var cart = Cart()` keeps the first one.'),
    pick('`$cart` does not compile. How do you declare the property?', code`
struct NoteField: View {
  let cart: Cart // an @Observable class
  var body: some View {
    TextField("Note", text: $cart.note)
  }
}`,
      ['@Bindable var cart: Cart', '@Published var cart: Cart', '@Observable var cart: Cart', '@Environment var cart: Cart'],
      '`@Bindable` makes bindings to the properties of an observable object that comes from outside.'),
  ],
  'sw-4': [
    typed('Which number does the screen show in the end?', code`
@State private var path: [Int] = []
// …
NavigationStack(path: $path) {
  HomeView()
    .navigationDestination(for: Int.self) { Text("\($0)") }
}
// Somebody taps a button that runs this:
path.append(1)
path.append(2)
path.append(3)
path.removeLast(2)`,
      '1',
      'The path is a normal array. After the last line it is `[1]`, and the last element is the screen on top.'),
    pick('A tap does nothing. Why?', code`
struct Book: Identifiable, Hashable { let id: Int; let title: String }

NavigationStack {
  List(books) { book in
    NavigationLink(book.title, value: book.id)
  }
  .navigationDestination(for: Book.self) { BookView(book: $0) }
}`,
      ['The link sends an Int, not a Book', 'The stack has no path', 'The list needs an id', 'Book must be a class'],
      'SwiftUI looks for a destination for the type of the value, and there is none for `Int`. Use `value: book`.'),
    pick('What happens after a tap on "Home"?', code`
@State private var path: [Int] = [4, 8, 15]
// …
Button("Home") { path = [] }`,
      ['The first screen appears', 'Screen 4 appears', 'Screen 8 appears', 'An empty screen appears'],
      'An empty path means that nothing lies on top of the root. SwiftUI goes back all the way in one step.'),
  ],
  'sw-5': [
    typed('Somebody types three letters quickly. How many searches start?', code`
TextField("Search", text: $query)
  .task(id: query) {
    guard !query.isEmpty else { return }
    try? await Task.sleep(for: .milliseconds(300))
    results = await search(query)
  }`,
      ['3', 'three'],
      'Each letter cancels the old task and wakes it up. But `try?` swallows this, and the task goes on to the search. Use `do { try await … } catch { return }`.'),
    pick('Sometimes the message appears although the network is fine. When?', code`
.task(id: listId) {
  do {
    items = try await load(listId)
    message = nil
  } catch {
    message = "Could not load"
  }
}`,
      ['When listId changes while it loads', 'When the list is empty', 'When the answer comes fast', 'When the view appears twice'],
      'A new id cancels the running task, and `load` throws because of that. Do not show a message for a cancelled task.'),
    pick('Somebody leaves the screen while it is loading. What happens?', code`
struct NewsView: View {
  @State private var news: [String] = []
  var body: some View {
    List(news, id: \.self) { Text($0) }
      .task { news = await loadNews() }
  }
}`,
      ['SwiftUI cancels the task', 'The task runs until it is done', 'The app crashes', 'The task pauses until you return'],
      '`.task` belongs to the view and ends with it. A `Task { }` in `onAppear` would go on.'),
  ],
  'sw-6': [
    line('This row looks right at the left edge of the screen, and wrong everywhere else. Which line is the reason?', code`
func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize,
                   subviews: Subviews, cache: inout ()) {
  var x: CGFloat = 0 «
  for view in subviews {
    let size = view.sizeThatFits(.unspecified)
    view.place(at: CGPoint(x: x, y: bounds.minY), proposal: .unspecified)
    x += size.width + 8
  }
}`,
      'The positions count from the screen of the parent, and not from your own corner. Start with `bounds.minX`.'),
    typed('Three views are 50 points wide each, with a gap of 8 between them. How many points too wide is the result?', code`
func sizeThatFits(proposal: ProposedViewSize,
                  subviews: Subviews, cache: inout ()) -> CGSize {
  let widths = subviews.map { $0.sizeThatFits(.unspecified).width }
  let gaps = 8 * CGFloat(subviews.count)
  return CGSize(width: widths.reduce(0, +) + gaps, height: 20)
}`,
      ['8', '8 points'],
      'Three views have only two gaps between them. Use `subviews.count - 1`, and think of the case without any view.'),
  ],
  'sw-7': [
    line('Swift 6 refuses this code. Which line is not safe?', code`
@MainActor final class Model { var items: [String] = [] }

func fetchItems() async -> [String] { ["Tea"] }

func reload(_ model: Model) async {
  let new = await fetchItems()
  model.items = new «
}`,
      'The model belongs to the main actor, and `reload` does not. Write `@MainActor func reload`, and the whole function runs there.', { fails: true }),
    pick('`parse` calculates for three seconds and has no `async`. What happens on the screen?', code`
struct ImportView: View {
  @State private var rows: [Row] = []
  var body: some View {
    Button("Import") {
      Task { rows = parse(hugeFile) }
    }
  }
}`,
      ['It freezes for 3 seconds', 'It stays smooth', 'It shows an empty list at once', 'It crashes'],
      '`Task { }` inherits the main actor from the view, so the work blocks the screen. Move it to a function that runs elsewhere, for example with `@concurrent`.'),
    line('Swift 6 refuses this code. Which line shares something that is not safe to share?', code`
final class Cache { var items: [String] = [] }

func fill() {
  let cache = Cache()
  Task.detached { cache.items.append("Tea") } «
  cache.items.append("Milk")
}`,
      'Two threads could change the same object at the same moment. Make `Cache` an actor.', { fails: true }),
  ],
  'sw-8': [
    line('There are 50,000 items, and typing is slow. Which line does too much work?', code`
struct Notes: View {
  let items: [Note]
  @State private var text = ""
  var body: some View {
    let sorted = items.sorted { $0.date < $1.date } «
    TextField("Title", text: $text)
    List(sorted) { note in Text(note.title) }
  }
}`,
      'Every letter runs `body` again, and with it the sorting. Sort once, when the items change.'),
    line('The list builds every row again for each small change. Which line is the reason?', code`
struct Todo: Identifiable {
  var title: String
  var isDone = false
  var id: UUID { UUID() } «
}

struct TodoList: View {
  let todos: [Todo]
  var body: some View { List(todos) { Text($0.title) } }
}`,
      'The id is new each time somebody asks for it, so every row looks like a new one. Write `let id = UUID()`.'),
    typed('How many rows does SwiftUI make when the screen opens?', code`
ScrollView {
  VStack {
    ForEach(0..<10_000) { number in
      Text("Row \(number)")
    }
  }
}`,
      ['10000', '10,000', '10_000', '10.000', 'all'],
      'A `VStack` makes all of its children at once. `LazyVStack` makes a row when it comes into view.'),
  ],
};
