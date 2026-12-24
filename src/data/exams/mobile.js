import { code, line, pick, prints, typed } from './kinds.js';

export const MOBILE_EXAM = {
  'mb-1': [
    pick('What did the app forget?', code`
POST /lists/7/items HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"name": "Milk", "userId": "mia"}

HTTP/1.1 401 Unauthorized`,
      ['The header with the token', 'The id of the new item', 'The date of the request', 'The name of the list'],
      'The server does not believe a `userId` in the body, because everybody could write one. It wants proof, and that is the token.', 'http'),
  ],
  'mb-2': [
    pick('Which answer breaks this contract?', code`
Item:
  type: object
  required: [id, name]
  properties:
    id: { type: integer }
    name: { type: string }
    note: { type: string }`,
      ['{ "id": "7", "name": "Milk" }', '{ "id": 7, "name": "" }', '{ "id": 7, "name": "Milk" }', '{ "name": "Milk", "id": 7, "note": "" }'],
      'The id is a text there, and the contract asks for a number. Swift would refuse it. The order does not matter, and note is optional.', 'yaml'),
  ],
  'mb-3': [
    prints(code`
import Foundation

enum Status: String, Decodable { case open, done }

let json = Data(#"["open", "done", "paused"]"#.utf8)
let list = try? JSONDecoder().decode([Status].self, from: json)
print(list?.count ?? 0)`,
      '0',
      'One unknown word makes the whole list fail, not only its own element. So an app needs a case for words that the server invents later.', 'swift'),
    prints(code`
const price = 0.1 + 0.2;
console.log(price === 0.3);
console.log(10 + 20 === 30);`,
      'false\ntrue',
      'Computers cannot store 0.1 exactly. Send money as whole cents.', 'js'),
  ],
  'mb-4': [
    line('The server answers with 500, and the app says "The data is not valid". Which line looks away?', code`
func loadItems() async throws -> [Item] {
  let url = baseURL.appending(path: "items")
  let (data, _) = try await URLSession.shared.data(from: url) «
  let decoder = JSONDecoder()
  return try decoder.decode([Item].self, from: data)
}`,
      'The `_` throws the response away, and the status code with it. URLSession does not treat 500 as an error.', { lang: 'swift' }),
    pick('The request fails. What do people read?', code`
.task {
  items = (try? await api.loadItems()) ?? []
  isLoading = false
}

if isLoading {
  ProgressView()
} else if items.isEmpty {
  Text("Your list is empty")
} else {
  List(items) { Text($0.name) }
}`,
      ['Your list is empty', 'A message about the error', 'The old items', 'A spinner that never ends'],
      '`try?` turns the failure into an empty list, and the screen tells a lie. A screen has four states, and one of them is "failed".', 'swift'),
  ],
  'mb-5': [
    typed('Which port does a server on your Mac use to reach the database?', code`
services:
  db:
    image: postgres:18
    ports:
      - "5433:5432"
    environment:
      POSTGRES_PASSWORD: only-for-development`,
      '5433',
      'The left side is your Mac, and the right side is inside the container.', 'yaml'),
    pick('In the Simulator, all is well. What happens on a real iPhone?', code`
#if DEBUG
let baseURL = URL(string: "http://localhost:3000")!
#else
let baseURL = URL(string: "https://api.example.com")!
#endif`,
      ['The app asks the iPhone itself', 'The app asks your Mac', 'The app asks api.example.com', 'The app does not start'],
      '`localhost` always means "this device". On the phone, use the name of your Mac, for example `mias-mac.local`.', 'swift'),
  ],
  'mb-6': [
    pick('Another app of your company has sent a token. What does this server do?', code`
const { payload } = await jwtVerify(token, companyKeys, {
  issuer: 'https://login.example.com',
});
req.userId = payload.sub;`,
      ['It accepts the token', 'It refuses the token', 'It asks the other app', 'It makes a new token'],
      'The signature and the issuer are right, because the same company has made it. Only the `audience` says for whom a token is, and nobody checks it.', 'js'),
    line('Which line puts the tokens in a place where they do not belong?', code`
func finish(_ tokens: Tokens) {
  let expires = Date.now.addingTimeInterval(600)
  session.accessToken = tokens.access
  session.expires = expires
  UserDefaults.standard.set(tokens.refresh, forKey: "refresh") «
}`,
      'UserDefaults is a plain file, and it is part of backups. A token is worth as much as a password, so it belongs into the Keychain.', { lang: 'swift' }),
  ],
  'mb-7': [
    pick('Three requests get a 401 at the same moment, and each calls `refresh()`. Every refresh token works once. What happens?', code`
func refresh() async throws {
  let new = try await api.refresh(using: tokens.refresh)
  tokens = new
  keychain.save(new)
}`,
      ['Mia is signed out', 'All three get new tokens', 'Two of them wait', 'The app crashes'],
      'The second one uses a token that is already used. For the server, this looks like a thief, and it ends the session. Let all requests share one refresh.', 'swift'),
    typed('The same token arrives twice at the same moment. How many of the two requests get a row back?', code`
UPDATE refresh_tokens
SET used_at = now()
WHERE hash = $1 AND used_at IS NULL
RETURNING user_id;`,
      ['1', 'one'],
      'The database lets one of them go first. The other one waits, looks again, and finds that `used_at` is no longer empty.', 'sql'),
  ],
  'mb-8': [
    line('With a bad connection, milk is on the list twice. Which line is in the wrong place?', code`
func add(_ name: String) async throws {
  for attempt in 1...3 {
    let item = NewItem(id: UUID(), name: name) «
    do {
      return try await api.post(item)
    } catch is URLError where attempt < 3 {
      try await Task.sleep(for: .seconds(attempt))
    }
  }
}`,
      'Each attempt gets a new id, so the server cannot see that it is the same item. Create it above the loop.', { lang: 'swift' }),
    typed('Which of these codes are left?', code`
const canRepeat = (status) => status >= 500 || status === 429;

[400, 404, 429, 503].filter(canRepeat);`,
      ['429, 503', '429 and 503'],
      'A wrong request stays wrong, so 400 and 404 do not help a second time. "Too many requests" and "not available" can pass.', 'js'),
  ],
  'mb-9': [
    line('The list is full, but the app shows the new item as saved. Which line misleads it?', code`
app.post('/lists/:id/items', async (req, res) => {
  const items = await itemsOf(req.params.id);
  if (items.length >= 200) {
    res.status(200).json({ error: 'list_full' }); «
    return;
  }
  res.status(201).json(await addItem(req.params.id, req.body));
});`,
      'The app looks at the status first, and 200 says that all is well. 409 fits here.', { lang: 'js' }),
    pick('Next year, the server sends the new code "list_locked". What does an old app show?', code`
func text(for problem: Problem) -> String {
  switch problem.code {
  case "list_full": "This list is full."
  case "name_taken": "This name is taken."
  default: "Something went wrong. Reference: \(problem.requestId)"
  }
}`,
      ['A general text with a reference', 'The text This list is full.', 'The word list_locked', 'Nothing, the app crashes'],
      'The default is there for exactly this. With the reference, you find the right lines in the log.', 'swift'),
  ],
  'mb-10': [
    pick('Mia has read page 1. Then three new items are added. What does she see on page 2?', code`
-- page 2
SELECT * FROM items
WHERE list_id = 7
ORDER BY created_at DESC
LIMIT 20 OFFSET 20;`,
      ['Three items for a second time', 'Three items are missing', 'Exactly the next 20 items', 'Only the three new items'],
      'Everything has moved down by three, and `OFFSET` only counts. A cursor says "after this item", and that stays right.', 'sql'),
    prints(code`
const read = (limit) => Math.min(Number(limit) || 20, 100);

console.log(read('5000'), read('abc'), read('50'));`,
      '100 20 50',
      'NaN is not a good number, so `||` takes the 20. The server decides about the maximum, and not the app.', 'js'),
  ],
  'mb-11': [
    pick('The server answers the first change with 404, every time. What happens to the others?', code`
while let change = outbox.first {
  do {
    try await send(change)
    outbox.removeFirst()
  } catch {
    return // try again later
  }
}`,
      ['They are never sent', 'They are sent before it', 'They are sent twice', 'They are deleted'],
      'One change that can never work blocks everything behind it. Drop it after a final error such as 404, and tell the person.', 'swift'),
    line('Sometimes a change never reaches a phone. Which line comes too late?', code`
app.get('/changes', async (req, res) => {
  const items = await query(
    'SELECT * FROM items WHERE updated_at > $1', [req.query.since]
  );
  const marker = new Date(); «
  res.json({ items, marker });
});`,
      'What is saved between the query and the marker is in neither of the two answers. Take the marker first. Then some items arrive twice, and that does no harm.', { lang: 'js' }),
    pick("Tom's phone was offline when Mia deleted the milk. What does he see after the next sync?", code`
-- Mia's request
DELETE FROM items WHERE id = 42;

-- Tom's sync
SELECT * FROM items WHERE list_id = 7 AND updated_at > $1;`,
      ['The milk is still there', 'The milk is gone', 'The milk is crossed out', 'The whole list is empty'],
      'A row that no longer exists cannot tell anybody that it is gone. Set `deleted_at` instead, and send the ids of deleted items.', 'sql'),
  ],
  'mb-12': [
    line('People can overwrite the photos of others. Which line trusts the app too much?', code`
app.post('/uploads', requireUser, async (req, res) => {
  const command = new PutObjectCommand({
    Bucket: 'photos',
    Key: req.body.path, «
    ContentType: 'image/jpeg',
  });
  res.json({ url: await getSignedUrl(s3, command, { expiresIn: 300 }) });
});`,
      'The app chooses the place, so it can also choose the place of somebody else. Build the name on the server, with the id of the person and a random part.', { lang: 'js' }),
  ],
  'mb-13': [
    line('After a short problem at Apple, many people get no messages any more. Which line is the reason?', code`
for (const token of tokens) {
  const status = await sendPush(token, message);
  if (status === 410) await deleteToken(token);
  if (status === 500) await deleteToken(token); «
  if (status === 429) await waitAWhile();
}`,
      '500 is a problem of Apple and not of the token. Only 410 says that the app is gone from this phone.', { lang: 'js' }),
  ],
  'mb-14': [
    pick('The connection was gone for a minute, and now it stands again. What about items from this minute?', code`
func follow(listId: Int) async {
  items = (try? await api.items(listId)) ?? []
  while !Task.isCancelled {
    try? await api.listen(listId) { event in show(event) }
    try? await Task.sleep(for: .seconds(2))
  }
}`,
      ['They are missing', 'They arrive at once', 'They arrive twice', 'They arrive with the next event'],
      'The events have passed while nobody was listening. Load the items inside of the loop: connect, catch up, listen.', 'swift'),
    pick('You run this server twice. Mia is connected to server 1, and Tom adds an item on server 2. What does Mia see?', code`
const open = new Set(); // the open answers

function tell(event) {
  for (const res of open) res.write('data: ' + event + '\n\n');
}`,
      ['Nothing', 'The item, at once', 'The item, twice', 'An error'],
      'Each server knows only its own connections. The news has to pass through something that both share, such as `NOTIFY` in PostgreSQL or Redis.', 'js'),
  ],
  'mb-16': [
    pick('The server for special offers is down. What does Mia see?', code`
app.get('/home', async (req, res) => {
  const [lists, offers] = await Promise.all([
    getLists(req.userId),
    getOffers(),
  ]);
  res.json({ lists, offers });
});`,
      ['An error, without her lists', 'Her lists, without offers', 'Her lists, with old offers', 'An empty page'],
      '`Promise.all` fails as soon as one part fails. Offers are nice to have, so catch their error: `getOffers().catch(() => [])`.', 'js'),
    line('Spring Boot can no longer tell people apart. Which line hides who is asking?', code`
async function getLists(req) {
  const response = await fetch(SPRING + '/lists', {
    headers: {
      Accept: 'application/json',
      Authorization: 'Bearer ' + process.env.SERVICE_TOKEN, «
      'X-Request-ID': req.id,
    },
  });
  return response.json();
}`,
      'The service token may do everything, for everybody. Pass on the token of the person, and Spring Boot can check it again.', { lang: 'js' }),
  ],
  'mb-17': [
    prints(code`
import Foundation

print("1.10.0" < "1.9.0")
print("1.10.0".compare("1.9.0", options: .numeric) == .orderedDescending)`,
      'true\ntrue',
      'As a text, "1.1" comes before "1.9", so the first line calls 1.10.0 the older version. `.numeric` compares the numbers: 10 is more than 9.', 'swift'),
    pick('The new server sends this answer. Which change breaks the old app?', code`
// old app
struct Item: Decodable {
  let id: Int
  let name: String
}

// new answer of the server
{ "id": 7, "title": "Milk", "note": null, "done": false }`,
      ['name is now title', 'There is a new note', 'note is null', 'There is a new done'],
      'Swift ignores fields that it does not know. But it needs `name`, and that is gone. Send both for as long as old apps exist.', 'swift'),
  ],
  'mb-18': [
    pick('Where does the time go?', code`
10:00:00.000  app     req=7f3  tap
10:00:00.120  node    req=7f3  received
10:00:00.130  node    req=7f3  asks spring
10:00:02.080  spring  req=7f3  answered in 40 ms
10:00:02.100  node    req=7f3  answered
10:00:02.220  app     req=7f3  shown`,
      ['On the way to Spring Boot', 'In the code of Spring Boot', 'In the code of Node.js', 'In the network of the phone'],
      'Spring Boot worked for 40 ms, but the answer came after 1950 ms. So the request waited before it began, for example for a free connection.', 'text'),
  ],
  'mb-19': [
    pick('The contract test is red for Spring Boot. Who is wrong?', code`
// Node.js answers     { "id": 7, "name": "Milk", "done": false }
// Spring Boot answers { "done": false, "id": 7, "name": "Milk" }

assert.deepEqual(Object.keys(item), ['id', 'name', 'done']);`,
      ['The test', 'Spring Boot', 'Node.js', 'The contract'],
      'The fields of a JSON object have no order. Sort the names before you compare them.', 'js'),
    typed('Your app gets a new field "note". In which order do you release A, B and C?', code`
A  The app sends "note"
B  The database gets a column "note", which may be empty
C  Both servers accept "note", also when it is missing`,
      ['B, C, A', 'BCA'],
      'Each part needs the one before. The app comes last, because you cannot take it back from the phones.', 'text'),
  ],
  'mb-20': [
    line('Somebody buys a laptop for one cent. Which line makes that possible?', code`
app.post('/orders', requireUser, async (req, res) => {
  const { productId, amount, price } = Order.parse(req.body); «
  const total = price * amount;
  await charge(req.userId, total);
  res.status(201).json(await saveOrder(req.userId, productId, total));
});`,
      'The price comes from the request, and everybody can write one by hand. Read it from your own database.', { lang: 'js' }),
    pick('Is this key a secret?', code`
enum Config {
  // Split up, so that nobody finds it
  static let a = "sk-live-"
  static let b = "9f8e7d6c"
  static var mapsKey: String { a + b }
}`,
      ['No, everybody with the app can read it', 'No, but only Apple can read it', 'Yes, because it is in two parts', 'Yes, apps in the store are encrypted'],
      'The app has to use the key, so people can watch it doing that. Keep the key on your server, and let the server ask the other service.', 'swift'),
  ],
};
