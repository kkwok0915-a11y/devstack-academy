import { q, fill, js, terminal, decide } from './helpers.js';

// Mobile + backend, level 1: an app and a server learn to speak the same language.
export const CONNECT_LESSONS = [
  {
    id: 'mb-1', trackId: 'mobile', tier: 'Beginner', minutes: 9, lang: 'http',
    title: 'What happens when you tap a button',
    summary: 'Follow one tap from the phone to the server, into the database and back.',
    read: [
      'You tap "Add", and a moment later the milk appears on your partner\'s phone. In between, a request travels to a server, the server checks it, a database stores it, and an answer comes back. This track follows one small app through all of these steps: a shopping list that several people share. The app is written in Swift. The server exists twice, once in Node.js and once in Spring Boot, so that you can compare them.',
      { h: 'Who does what', p: 'The app shows things and reacts to your finger. It also keeps a copy for the moments without a connection. The server knows who you are, decides what you may do, and looks after the one true version of the data. The database stores it. Apple\'s push service wakes up the other phones when there is something new.' },
      { h: 'Why the app never talks to the database', p: 'An app runs on devices that you do not control. Everybody can take the file apart and read the text inside, and everybody can send requests without the app. A database password in an app is therefore a public password. For the same reason, the server has to check everything again, even if the app has checked it already.' },
      { h: 'When you need a server', p: 'You need one to share data between people or devices, to keep secrets, and to do work while the phone is in a pocket. An app for one person on one phone, such as a timer, does not need a server. Leave it out as long as you can.' },
      { h: 'The server does not know that you are an iPhone', p: 'It only sees HTTP requests. An Android app or a website can send the very same ones. That is good news: you build the rules once, and every app can use them.' },
    ],
    flow: {
      title: 'One tap, step by step',
      steps: [
        ['app', 'server', 'POST /lists/7/items', 'Mia taps "Add". The app sends the name of the item, and a token that says who she is.'],
        ['server', 'server', 'Check', 'Is the token valid? Is Mia a member of list 7? Does the item have a name?'],
        ['server', 'db', 'INSERT INTO items', 'The server saves the item.'],
        ['db', 'server', 'The new row', 'Now the item has a time and a fixed place.'],
        ['server', 'app', '201 Created', 'The app receives the finished item as JSON, and shows it.'],
        ['server', 'apple', 'Push message', 'A moment later, in the background: "Milk is on the list". Apple delivers it to the other members.'],
      ],
    },
    code: `# The app asks
POST /lists/7/items HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJFUzI1NiJ9...
Content-Type: application/json

{ "name": "Milk" }

# The server answers
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10",
  "name": "Milk",
  "done": false
}`,
    notes: [
      ['POST /lists/7/items', 'The method says what to do, and the path says where.'],
      ['Authorization: Bearer', 'Proves who is asking. It travels with every request, because the server does not remember you.'],
      ['Content-Type: application/json', 'Tells the other side how to read the body.'],
      ['HTTP/1.1 201 Created', 'It worked, and something new exists now.'],
    ],
    keyPoints: ['The app shows, the server decides, and the database stores.', 'Everything inside an app can be read by others.', 'Each request brings everything that the server needs to know.'],
    mistake: 'Hiding a secret key in the app, "just for the first version". People run programs that search apps for keys. The bill for your maps or your AI service then grows overnight.',
    challenge: 'Draw the same picture for an app that you use every day, such as a messenger. Which parts work without a connection? What must the server check?',
    exercise: decide('App or server? Decide where each job belongs.', [
      ['A shop takes 10 percent off from the third item. Who calculates the price that the customer pays?',
        ['The server. The app may show a preview.', 'Right. Somebody could change the request. The price that counts comes from the server.'],
        ['The app, because it already knows all items.', 'Then anybody who writes their own request decides what they pay.'],
        ['Both calculate it, and the lower price counts.', 'An attacker simply sends a low price. And two calculations will differ sooner or later.']],
      ['Your app shows the weather. The weather service needs a secret key, and you pay for each request. Where does the key live?',
        ['On your server, which asks the weather service.', 'The key never leaves the server. The server can also keep each answer for ten minutes, and that saves money.'],
        ['In the app, well hidden in the code.', 'Text in an app is found within minutes. Soon others use your key, and you pay for it.'],
        ['In a file that the app downloads at the first start.', 'Whoever has the app can download the same file.']],
      ['A message was sent at 14:02 in Adelaide. Where does it become "5 minutes ago"?',
        ['In the app. The server sends the time in a standard format.', 'Only the phone knows the language and the time zone of its owner. And it can update the text every minute.'],
        ['On the server, which sends the finished text.', 'The server would have to know the language of every phone. A minute later, the text is wrong.'],
        ['In the database, in one column for each language.', 'The database should store the moment itself. The text around it changes all the time.']],
      ['Tom is not a member of list 7, so the app does not show it to him. What else do you need?',
        ['The server checks the membership on every request.', 'Tom can use a tool instead of your app. Only the server can keep him out.'],
        ['Nothing, because he cannot see the list.', 'He sends a request for list 7 by hand, and gets everything.'],
        ['A second check in the app, before it opens the list.', 'Checks in the app help honest people. They do not stop anybody else.']],
    ]),
    questions: [
      q('Why should an app never connect directly to your database?', ['Its password would be on every phone that has the app', 'iPhones cannot open a connection to a database', 'A database can serve only one app at a time'], 'Somebody would find the password, and could then read and change everything.'),
      q('The app has already checked that the name is not empty. What should the server do?', ['Check it again', 'Trust the app, because Apple has reviewed it', 'Check it only for requests from Android'], 'The server cannot know whether a request really comes from your app.'),
      q('You write an Android version of your app. What changes on the server?', ['Usually nothing, because the requests stay the same', 'It needs a second database for Android', 'It has to be rewritten in Kotlin'], 'The server sees only HTTP and JSON. It does not matter which language the app is written in.'),
    ],
  },
  {
    id: 'mb-2', trackId: 'mobile', tier: 'Beginner', minutes: 11,
    title: 'One contract, two servers',
    summary: 'Write down what the app may ask and what it gets back, and build it in Node.js and in Spring Boot.',
    read: [
      'An app and a server are often written by different people, in different languages, and released on different days. They fit together only because both keep to the same contract. If the contract is clear, the app cannot tell which server is answering. You can even replace one with the other.',
      { h: 'What belongs in the contract', p: 'For each address, write down five things: the method and the path, what you send, what you get back, which errors can happen, and who may ask. Do this before you write code. It is much easier to change a sentence than an app that is already on 10,000 phones.' },
      { h: 'Leave room to grow', p: 'Return an object, such as `{ "items": [...] }`, and not only the list. Later you can add `"nextCursor"` or `"updatedAt"` next to it, and old versions of the app do not notice. If the answer is only a list, there is no place for anything new.' },
      { h: 'Same result, different habits', p: 'In Node.js, a route is a function, and you decide which packages you add. In Spring Boot, a route is a method in a class, and the Java types describe the JSON. Open the tabs in the next step, and compare them line by line. The app does not change at all.' },
      { h: 'A contract that computers can read', p: 'OpenAPI is the standard format for such contracts. With it, you can create documentation, test data and even code. Apple\'s Swift OpenAPI Generator writes the Swift types for the app. Spring Boot can create the file from your controllers with a library called springdoc.' },
    ],
    files: [
      {
        name: 'Contract', lang: 'yaml',
        code: `openapi: 3.1.0
info: { title: Shopping API, version: "1.0" }
paths:
  /lists/{listId}/items:
    get:
      parameters:
        - { name: listId, in: path, required: true, schema: { type: integer } }
      responses:
        "200":
          description: The items of this list
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ItemsResponse" }
        "404":
          description: No such list, or you are not a member
components:
  schemas:
    ItemsResponse:
      type: object
      required: [items]
      properties:
        items: { type: array, items: { $ref: "#/components/schemas/Item" } }
    Item:
      type: object
      required: [id, name, done]
      properties:
        id: { type: string, format: uuid }
        name: { type: string }
        done: { type: boolean }`,
        notes: [
          ['/lists/{listId}/items', 'The address, with a place for the number of the list.'],
          ['"404"', 'Errors are part of the contract too.'],
          ['required: [id, name, done]', 'The app can rely on these fields. Everything else may be missing.'],
        ],
      },
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct Item: Decodable, Identifiable {
  let id: UUID
  let name: String
  let done: Bool
}

struct ItemsResponse: Decodable {
  let items: [Item]
}

func loadItems(listId: Int) async throws -> [Item] {
  let url = URL(string: "https://api.example.com/lists/\\(listId)/items")!
  let (data, _) = try await URLSession.shared.data(from: url)
  return try JSONDecoder().decode(ItemsResponse.self, from: data).items
}`,
        notes: [
          ['struct Item: Decodable', 'The names and types of the contract, in Swift.'],
          ['try await URLSession.shared.data(from: url)', 'Sends the request. The screen stays usable while the app waits.'],
          ['decode(ItemsResponse.self', 'Turns the JSON into Swift values, or throws if it does not fit.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `import express from 'express';
import { listItems } from './items.js';

const app = express();

app.get('/lists/:listId/items', async (req, res) => {
  const items = await listItems(req.params.listId);
  res.json({ items });
});

app.listen(3000);`,
        notes: [
          ["app.get('/lists/:listId/items'", 'A function for this method and this path.'],
          ['await listItems(', 'Reads the rows from PostgreSQL, as in the Node.js track.'],
          ['res.json({ items })', 'An object with a list inside, so that there is room for more later.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestController
class ItemController {

  record ItemDto(UUID id, String name, boolean done) {}
  record ItemsResponse(List<ItemDto> items) {}

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @GetMapping("/lists/{listId}/items")
  ItemsResponse items(@PathVariable long listId) {
    return new ItemsResponse(service.itemsOf(listId));
  }
}`,
        notes: [
          ['record ItemDto(UUID id, String name, boolean done)', 'The same three fields as in Swift. Spring writes them as JSON.'],
          ['record ItemsResponse(List<ItemDto> items)', 'Becomes `{ "items": [...] }`.'],
          ['@PathVariable long listId', 'Java wants a number here. For `/lists/abc/items`, Spring answers with 400 by itself.'],
        ],
      },
    ],
    keyPoints: ['Agree on the contract before you write code.', 'Return an object, so that you can add fields later.', 'If both servers keep to the contract, the app cannot tell them apart.'],
    mistake: 'Sending the rows of the database as they are. The app then depends on the names of your columns, and you can never change a table again without breaking phones.',
    challenge: 'Write the contract for adding an item: method, path, body, answer and all errors that you can think of. Then build it on the server that you know better.',
    exercise: fill('The route exists in Node.js. Write the same one for Spring Boot, so that the app notices no difference.', `// app.get('/lists/:listId/members', async (req, res) => {
//   const members = await listMembers(req.params.listId);
//   res.json({ members });
// });

@RestController
class MemberController {

  record MemberDto(UUID id, String name) {}
  record MembersResponse(List<MemberDto> ⟦members⟧) {}

  private final MemberService service;

  MemberController(MemberService service) { this.service = service; }

  ⟦@GetMapping⟧("/lists/⟦{listId}⟧/members")
  MembersResponse members(⟦@PathVariable⟧ long listId) {
    return ⟦new⟧ MembersResponse(service.membersOf(⟦listId⟧));
  }
}`, 'The name of the field in the record becomes the name in the JSON.', 'java'),
    questions: [
      q('Why is `{ "items": [...] }` better than only `[...]`?', ['You can add more fields later without breaking the app', 'JSON does not allow a list at the start', 'It takes up less space on the way'], 'The first page of a long list, for example, needs a place for "there is more".'),
      q('You replace the Node.js server with Spring Boot. What has to change in the app?', ['Nothing, if both keep to the same contract', 'All structs, because Java uses other types', 'The app has to be submitted to Apple again'], 'The app sees the address, the status and the JSON. The language behind them is invisible.'),
      q('When is the best time to agree on the contract?', ['Before app and server are written', 'When the app is finished', 'After the first users have complained'], 'Then two people can work at the same time, and both know what they will get.'),
    ],
  },
  {
    id: 'mb-3', trackId: 'mobile', tier: 'Beginner', minutes: 11,
    title: 'JSON that all sides understand',
    summary: 'Send dates, missing values, money and ids so that Swift, JavaScript and Java read the same thing.',
    read: [
      'JSON knows only text, numbers, true and false, null, lists and objects. It has no dates, no money and no fixed set of choices. Swift, JavaScript and Java each have their own ideas about these. Most errors between an app and its server happen right here, so agree on a few rules.',
      { h: 'Dates', p: 'Send a moment as text in UTC, in the format ISO 8601: `2026-12-22T06:30:00Z`. The app turns it into the local time of its owner. Watch the details. JavaScript writes milliseconds, as in `06:30:00.000Z`. Java writes as many digits as it has. Put one form into the contract, and send whole seconds if your app does not need more.' },
      { h: 'Missing values', p: 'In Swift, an optional property may be `null` or missing in the JSON. Any other property has to be there. If a single item has no `name`, the whole list fails to load. So make a property optional in the app if the server does not promise it. And on the server, never drop a field that the contract promises.' },
      { h: 'Choices that will grow', p: 'Today a category is `food` or `household`. Next year somebody adds `pets`. Apps that are already installed do not know this word. If they use an enum without a way out, the list no longer loads. So give every enum in the app a case for "something else", from the first version on.' },
      { h: 'Ids and money', p: 'Send ids as text. JavaScript rounds whole numbers above 9,007,199,254,740,991, and then an id silently points to another row. Send money in the smallest unit, as a whole number, together with the currency: `{ "cents": 1999, "currency": "AUD" }`. A number such as 19.99 cannot be stored exactly.' },
    ],
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct Item: Decodable, Identifiable {
  let id: UUID
  let name: String
  let done: Bool
  let note: String?
  let category: Category
  let updatedAt: Date
}

enum Category: String, Decodable {
  case food, household, other

  // A newer server may send a word that this version does not know
  init(from decoder: any Decoder) throws {
    let word = try decoder.singleValueContainer().decode(String.self)
    self = Category(rawValue: word) ?? .other
  }
}

func decodeItem(_ data: Data) throws -> Item {
  let decoder = JSONDecoder()
  decoder.dateDecodingStrategy = .iso8601
  return try decoder.decode(Item.self, from: data)
}`,
        notes: [
          ['let note: String?', 'May be `null`, or missing.'],
          ['?? .other', 'The way out for words that do not exist yet.'],
          ['.dateDecodingStrategy = .iso8601', 'Reads `2026-12-22T06:30:00Z`. Without this line, Swift expects a number.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `// Turns a row from PostgreSQL into the JSON of the contract
export function toItem(row) {
  return {
    id: String(row.id),
    name: row.name,
    done: row.done,
    note: row.note ?? null,
    category: row.category,
    updatedAt: row.updated_at.toISOString().replace(/\\.\\d+/, ''),
  };
}`,
        notes: [
          ['String(row.id)', 'Ids travel as text.'],
          ['row.note ?? null', '`undefined` would disappear from the JSON. `null` stays visible.'],
          [".replace(/\\.\\d+/, '')", 'Removes the milliseconds, because the contract asks for whole seconds.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `record ItemDto(
    UUID id,
    String name,
    boolean done,
    String note,
    String category,
    Instant updatedAt) {

  static ItemDto from(Item item) {
    return new ItemDto(
        item.getId(),
        item.getName(),
        item.isDone(),
        item.getNote(),
        item.getCategory().name().toLowerCase(Locale.ROOT),
        item.getUpdatedAt().truncatedTo(ChronoUnit.SECONDS));
  }
}`,
        notes: [
          ['Instant updatedAt', 'A moment in time, without a time zone. Spring writes it as text in UTC.'],
          ['.toLowerCase(Locale.ROOT)', 'Java writes constants in capitals, and the contract uses small letters. `ROOT` keeps it the same in every country.'],
          ['truncatedTo(ChronoUnit.SECONDS)', 'Whole seconds, exactly as the Node.js server sends them.'],
        ],
      },
    ],
    insight: 'Milliseconds are a trap that is easy to miss. On iOS 26, `.iso8601` reads them. On iOS 18, the same JSON fails, and the whole list stays empty. So also test with the oldest iOS version that your app supports.',
    keyPoints: ['One format for dates, in UTC, written in the contract.', 'Optional in the app means "the server may leave it out".', 'Every enum in an app needs a case for unknown words.'],
    mistake: 'Testing with your own example JSON only. Save a few real answers from the server, and let a test in the app decode them. It finds a wrong date format before your users do.',
    challenge: 'Take an answer from an API that you use. Which fields could be missing one day? What does your app do then?',
    exercise: js('Write `toItem(row)`. It turns a row from the database into the JSON of the contract: the id as text, `done` as true or false, `null` when there is no note, and the date in UTC with whole seconds.', `function toItem(row) {
  // your code here
}`, [
      ["toItem({ id: 12, name: 'Milk', done: 1, note: 'low fat', updated_at: new Date('2026-12-22T06:30:00.123Z') })", { id: '12', name: 'Milk', done: true, note: 'low fat', updatedAt: '2026-12-22T06:30:00Z' }, 'A row with a note'],
      ["toItem({ id: 13, name: 'Bread', done: 0, updated_at: new Date('2026-12-22T17:00:00+10:30') })", { id: '13', name: 'Bread', done: false, note: null, updatedAt: '2026-12-22T06:30:00Z' }, 'No note, and a time from Adelaide'],
    ], `function toItem(row) {
  return {
    id: String(row.id),
    name: row.name,
    done: Boolean(row.done),
    note: row.note ?? null,
    updatedAt: row.updated_at.toISOString().replace(/\\.\\d+/, ''),
  };
}`, '`toISOString()` always gives you UTC, with milliseconds. Remove the dot and the digits after it.'),
    questions: [
      q('The server adds the category "pets". What happens in an installed app whose enum has no way out?', ['Decoding fails, and the list does not load', 'The app shows the item without a category', 'The app updates itself at once'], 'One unknown word is enough. A case such as `.other` prevents that, but only if it was there from the start.'),
      q('Why do you send 19.99 dollars as 1999 cents?', ['Whole numbers are exact, and 19.99 is not', 'JSON does not allow a point in a number', 'The text is shorter, so it arrives earlier'], 'Computers store 19.99 as a number that is only very close to it. If you add up many of them, the cents no longer fit.'),
      q('Who should turn a UTC time into the local time?', ['The app, because it knows where its owner is', 'The database, when it saves the row', 'The server, from the address of the request'], 'The same list may be read in Adelaide and in Hong Kong at the same moment.'),
    ],
  },
  {
    id: 'mb-4', trackId: 'mobile', tier: 'Beginner', minutes: 12, lang: 'swift',
    title: 'An API client for your app',
    summary: 'Put everything about the network in one place, and show loading, content and errors on the screen.',
    read: [
      'At first, every screen has its own few lines with `URLSession`. Soon the address, the token and the check of the status code stand in twenty places. Move them into one small type, the API client. The screens then only say what they want.',
      { h: 'A 404 is not an error for URLSession', p: '`URLSession` throws only when it gets no answer at all. A 404 or a 500 is an answer, so you have to look at the status code yourself. If you forget it, your app tries to read an error message as if it were a list.' },
      { h: 'Three parts', p: 'The client knows HTTP. The store keeps the data for the screens and decides what to load. The view shows the state of the store. This is the same idea as routes, services and repositories on the server: each part has one job, and can change without the others.' },
      { h: 'Four states of a screen', p: 'Every screen that loads something can be in four states: loading, empty, filled and failed. Design all four. People forgive a slow network. They do not forgive a white screen without an explanation.' },
      { h: 'Ready for tests', p: 'The client gets its address and its session from outside. In a preview or a test, you pass in others, and no request leaves your Mac.' },
    ],
    files: [
      {
        name: 'APIClient.swift', lang: 'swift',
        code: `enum APIError: Error {
  case status(Int)
}

struct APIClient {
  var baseURL: URL
  var session = URLSession.shared

  func send<Answer: Decodable>(
    _ path: String,
    method: String = "GET",
    query: [URLQueryItem] = [],
    body: (any Encodable)? = nil
  ) async throws -> Answer {
    var url = baseURL.appending(path: path)
    if !query.isEmpty { url.append(queryItems: query) }

    var request = URLRequest(url: url)
    request.httpMethod = method
    if let body {
      request.httpBody = try JSONEncoder().encode(body)
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    }

    let (data, response) = try await session.data(for: request)
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    guard (200..<300).contains(status) else { throw APIError.status(status) }
    return try JSONDecoder().decode(Answer.self, from: data)
  }
}`,
        notes: [
          ['func send<Answer: Decodable>(', 'Works for every kind of answer. Swift takes the type from the place where you use it.'],
          ['baseURL.appending(path: path)', 'The address of the server stands in one place only.'],
          ['guard (200..<300).contains(status)', 'Everything outside of 200 to 299 becomes an error.'],
        ],
      },
      {
        name: 'ShoppingStore.swift', lang: 'swift',
        code: `struct NewItem: Encodable {
  let name: String
}

@MainActor @Observable
final class ShoppingStore {
  private(set) var items: [Item] = []
  private(set) var isLoading = false
  private(set) var problem: String?

  private let api: APIClient
  private let listId: Int

  init(api: APIClient, listId: Int) {
    self.api = api
    self.listId = listId
  }

  func load() async {
    isLoading = true
    defer { isLoading = false }
    do {
      let answer: ItemsResponse = try await api.send("lists/\\(listId)/items")
      items = answer.items
      problem = nil
    } catch {
      problem = "The list could not be loaded."
    }
  }

  func add(_ name: String) async throws {
    let body = NewItem(name: name)
    let item: Item = try await api.send("lists/\\(listId)/items", method: "POST", body: body)
    update(item)
  }

  // Replaces the item with the same id, or adds it at the end
  func update(_ item: Item) {
    if let index = items.firstIndex(where: { $0.id == item.id }) {
      items[index] = item
    } else {
      items.append(item)
    }
  }
}`,
        notes: [
          ['@MainActor @Observable', 'The screens follow every change, and all changes happen on the main thread.'],
          ['private(set) var items', 'The views can read it. Only the store can change it.'],
          ['let answer: ItemsResponse', 'This type tells `send` what to decode.'],
          ['defer { isLoading = false }', 'Runs at the end in any case, also after an error.'],
        ],
      },
      {
        name: 'ShoppingView.swift', lang: 'swift',
        code: `struct ShoppingView: View {
  @State var store: ShoppingStore

  var body: some View {
    List(store.items) { item in
      Text(item.name).strikethrough(item.done)
    }
    .overlay {
      if store.items.isEmpty {
        if store.isLoading {
          ProgressView()
        } else if let problem = store.problem {
          ContentUnavailableView(problem, systemImage: "wifi.slash")
        } else {
          ContentUnavailableView("Nothing to buy", systemImage: "cart")
        }
      }
    }
    .task { await store.load() }
    .refreshable { await store.load() }
  }
}`,
        notes: [
          ['.overlay', 'Loading, failed and empty lie on top of the list, and only while there is nothing to show.'],
          ['.task { await store.load() }', 'Starts when the screen appears, and stops when it goes away.'],
          ['.refreshable', 'Pull down to load again.'],
        ],
      },
    ],
    keyPoints: ['One place for the address, the headers and the status code.', 'Look at the status code yourself, because URLSession does not.', 'Every screen has four states: loading, empty, filled and failed.'],
    mistake: 'Replacing a filled list with an error screen because one refresh has failed. Keep what you have, and show a small message instead. An old list is much better than none.',
    challenge: 'Add a method that marks an item as done with `PATCH`. Then switch your phone to flight mode. What does the person see?',
    exercise: fill('Send a new item to the server, and return the finished one.', `func addItem(_ name: String, to listId: Int) async ⟦throws⟧ -> Item {
  var request = ⟦URLRequest⟧(url: baseURL.appending(path: "lists/\\(listId)/items"))
  request.httpMethod = "⟦POST⟧"
  request.setValue("application/json", forHTTPHeaderField: "⟦Content-Type⟧")
  request.httpBody = try ⟦JSONEncoder⟧().encode(["name": name])

  let (data, response) = try ⟦await⟧ URLSession.shared.data(for: request)
  let status = (response as? HTTPURLResponse)?.⟦statusCode⟧ ?? 0
  guard status == 201 else { throw APIError.status(status) }
  return try JSONDecoder().decode(⟦Item.self⟧, from: data)
}`, 'Creating something uses POST, and the body has to be marked as JSON.'),
    questions: [
      q('The server answers with 500. What does `URLSession` do?', ['It returns the answer as usual, and you check the status', 'It throws an error at once', 'It tries again until the server answers with 200'], 'It throws only if there is no answer, for example without a connection.'),
      q('A refresh fails, and the screen already shows a list. What is best?', ['Keep the list, and show a small message', 'Clear the list, and show an error screen', 'Show nothing, so that nobody worries'], 'People can still work with the old list, and they know that it may be out of date.'),
      q('Why does the API client get its address from outside?', ['So that tests and previews can use another one', 'Because Swift does not allow fixed addresses', 'So that people can type in their own server'], 'The same client then works with your Mac, with the test server and in production.'),
    ],
  },
  {
    id: 'mb-5', trackId: 'mobile', tier: 'Beginner', minutes: 9,
    title: 'Run the app and both servers on your Mac',
    summary: 'Connect the Simulator and a real iPhone to a server on your own desk.',
    read: [
      'While you build, everything runs on one Mac: the database, one server or both, and the app in the Simulator. This lesson shows how the parts find each other, and what to do when they do not.',
      { h: 'The Simulator shares your network', p: 'Node.js listens on port 3000, and Spring Boot on port 8080. The Simulator uses the network of your Mac, so the app reaches them at `http://localhost:3000` and `http://localhost:8080`.' },
      { h: 'A real iPhone is another computer', p: 'On a phone, `localhost` means the phone itself. Use the name of your Mac instead, for example `http://mias-mac.local:3000`. You find it in the System Settings under General and Sharing. Both devices have to be in the same Wi-Fi. The first time, iOS asks whether the app may look for devices in the local network.' },
      { h: 'iOS wants https', p: 'By default, iOS blocks unencrypted `http`. For development, you can allow it for your own network only, with the key `NSAllowsLocalNetworking`. Never use `NSAllowsArbitraryLoads`, which allows it everywhere. In production, your server needs https, and most hosting companies set that up for you.' },
      { h: 'One switch for the address', p: 'Let the kind of build decide which server the app uses. Then a test address can never reach the App Store.' },
    ],
    files: [
      {
        name: 'Terminal', lang: 'bash',
        code: `# 1. The database for both servers
docker compose up -d

# 2. Node.js, on port 3000
cd node-server
npm run dev

# 3. Spring Boot, on port 8080 (in a second window)
cd spring-server
./mvnw spring-boot:run

# 4. Ask both the same question
curl localhost:3000/lists/7/items
curl localhost:8080/lists/7/items`,
        notes: [
          ['docker compose up -d', 'Starts what is described in `compose.yaml`, in the background.'],
          ['curl localhost:3000/lists/7/items', 'Always try the server without the app first. Then you know which side has the problem.'],
        ],
      },
      {
        name: 'compose.yaml', lang: 'yaml',
        code: `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: only-for-development
      POSTGRES_DB: shop
    ports:
      - "5432:5432"
    volumes:
      - data:/var/lib/postgresql

volumes:
  data:`,
        notes: [
          ['image: postgres:18', 'The same version as in production.'],
          ['data:/var/lib/postgresql', 'Keeps the data when you restart the container.'],
        ],
      },
      {
        name: 'Backend.swift', lang: 'swift',
        code: `enum Backend {
  #if DEBUG
  static let url = URL(string: "http://localhost:3000")!          // Node.js
  // static let url = URL(string: "http://localhost:8080")!       // Spring Boot
  // static let url = URL(string: "http://mias-mac.local:3000")!  // from a real iPhone
  #else
  static let url = URL(string: "https://api.example.com")!
  #endif
}

let api = APIClient(baseURL: Backend.url)`,
        notes: [
          ['#if DEBUG', 'True when you run the app from Xcode.'],
          ['#else', 'Used for TestFlight and the App Store.'],
        ],
      },
      {
        name: 'Info.plist', lang: 'html',
        code: `<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsLocalNetworking</key>
  <true/>
</dict>

<key>NSLocalNetworkUsageDescription</key>
<string>Connects to the test server on your Mac.</string>`,
        notes: [
          ['NSAllowsLocalNetworking', 'Allows `http` for `localhost`, for names that end in `.local` and for IP addresses. Everything else still needs https.'],
          ['NSLocalNetworkUsageDescription', 'The text that iOS shows when it asks for permission.'],
        ],
      },
    ],
    keyPoints: ['In the Simulator, `localhost` is your Mac. On an iPhone, it is the iPhone.', 'Allow plain http only for your own network.', 'Test the server with `curl` before you blame the app.'],
    mistake: 'Changing the address by hand before a release. One day you forget it, and an app that calls `localhost` lands on 10,000 phones.',
    challenge: 'Start both servers, and switch the app from one to the other. Does everything look the same? If not, which side breaks the contract?',
    exercise: terminal('Start the database and both servers, and ask each of them for list 7.', [
      ['Start the database from compose.yaml, in the background', '^docker compose up (-d|--detach)( db)?$', 'Container db  Started', 'docker compose up -d'],
      ['Start the Node.js server with its script "dev"', '^npm run dev$', '> node --watch --env-file=.env server.js\n\nListening on port 3000', 'npm run dev'],
      ['Ask it for the items of list 7', '^curl (-i |-s )?(http://)?localhost:3000/lists/7/items$', '{"items":[{"id":"0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10","name":"Milk","done":false}]}', 'curl localhost:3000/lists/7/items'],
      ['Start the Spring Boot server with the Maven script', '^\\./mvnw spring-boot:run$', 'Tomcat started on port 8080 (http) with context path \'/\'', './mvnw spring-boot:run'],
      ['Ask this server the same question', '^curl (-i |-s )?(http://)?localhost:8080/lists/7/items$', '{"items":[{"id":"0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10","name":"Milk","done":false}]}', 'curl localhost:8080/lists/7/items'],
      ['Stop the database again', '^docker compose (down|stop)$', 'Container db  Removed', 'docker compose down'],
    ]),
    questions: [
      q('Your app runs on a real iPhone and asks `http://localhost:3000`. Why is there no answer?', ['localhost is the iPhone itself', 'iPhones cannot use port 3000', 'The server allows only one device'], 'Use the name of your Mac, such as `mias-mac.local`, and the same Wi-Fi.'),
      q('What does `NSAllowsLocalNetworking` allow?', ['Plain http inside your own network', 'Plain http to every server', 'Any app to read your files'], 'For servers on the internet, iOS still insists on https.'),
      q('The app shows an error, and you do not know why. What do you try first?', ['Ask the server directly with curl', 'Delete the app and install it again', 'Rewrite the API client'], 'If `curl` gets a good answer, the problem is in the app or on the way. If not, look at the server.'),
    ],
  },
];
