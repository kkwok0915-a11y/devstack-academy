import { q, fill, js } from './helpers.js';

// Mobile + backend, level 3: fast, offline, and up to date on every phone.
export const LIVE_LESSONS = [
  {
    id: 'mb-10', trackId: 'mobile', tier: 'Advanced', minutes: 11,
    title: 'Long lists and images',
    summary: 'Load a long list page by page, and send images in the size that the screen needs.',
    read: [
      'A list with 20 items loads in one go. A list with 20,000 does not. The app waits for seconds, and the phone uses up data and battery for rows that nobody looks at.',
      { h: 'Page by page', p: 'The server sends the first 30 entries, together with a cursor that says where to continue. When the last row appears on the screen, the app asks for the next page with this cursor. If there is no cursor in the answer, the end is reached.' },
      { h: 'Why not page numbers?', p: 'You are reading page 1, and somebody adds a new entry at the top. Everything moves down by one. On page 2, you see the last entry of page 1 again. If something is deleted instead, you miss one. A cursor says "after this entry", so nothing moves.' },
      { h: 'Never put images into JSON', p: 'Send only the address of an image. The app then loads images separately, and only those that are on the screen. Send the right size, too. If a square of 60 points shows a photo with 4,000 pixels, nearly all of the data was sent for nothing. Let the server or an image service prepare small versions.' },
      { h: '"Has it changed?"', p: 'With an answer, the server can send a short fingerprint in the header `ETag`. The next time, the app sends the fingerprint back. If nothing has changed, the server answers with 304 and no body. `URLSession` does this by itself. Express adds the header by itself too. In Spring Boot, you switch it on with a `ShallowEtagHeaderFilter`.' },
    ],
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct Entry: Decodable, Identifiable {
  let id: String
  let name: String
  let photo: URL?
}

struct Page: Decodable {
  let items: [Entry]
  let nextCursor: String?
}

@MainActor @Observable
final class HistoryStore {
  private(set) var entries: [Entry] = []
  private var cursor: String?
  private var isAtEnd = false
  private var isLoading = false
  private let api: APIClient

  init(api: APIClient) { self.api = api }

  func loadMore() async {
    guard !isLoading, !isAtEnd else { return }
    isLoading = true
    defer { isLoading = false }

    let query = cursor.map { [URLQueryItem(name: "after", value: $0)] } ?? []
    guard let page: Page = try? await api.send("history", query: query)
    else { return }
    entries += page.items
    cursor = page.nextCursor
    isAtEnd = page.nextCursor == nil
  }
}

struct HistoryView: View {
  @State var store: HistoryStore

  var body: some View {
    List(store.entries) { entry in
      HStack {
        AsyncImage(url: entry.photo) { image in
          image.resizable().scaledToFill()
        } placeholder: {
          Color.secondary.opacity(0.2)
        }
        .frame(width: 60, height: 60)
        .clipShape(.rect(cornerRadius: 8))
        Text(entry.name)
      }
      .onAppear {
        if entry.id == store.entries.last?.id {
          Task { await store.loadMore() }
        }
      }
    }
    .task { await store.loadMore() }
  }
}`,
        notes: [
          ['guard !isLoading, !isAtEnd', 'Never loads the same page twice, and stops at the end.'],
          ['entry.id == store.entries.last?.id', 'The last row has appeared, so get the next page.'],
          ['AsyncImage(url: entry.photo)', 'Loads the image when the row appears, and shows a grey square until then.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `const PageQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  after: z.string().regex(/^\\d+$/).optional(),
});

app.get('/history', async (req, res) => {
  const { limit, after = null } = PageQuery.parse(req.query);

  const { rows } = await pool.query(
    \`SELECT id, name, photo FROM history
     WHERE user_id = $1 AND ($2::bigint IS NULL OR id < $2)
     ORDER BY id DESC
     LIMIT $3\`,
    [req.userId, after, limit + 1] // one more: is there another page?
  );

  const items = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? items.at(-1).id : null;
  res.json({ items, nextCursor });
});`,
        notes: [
          ['.max(100).default(30)', 'Nobody can ask for a million rows. A larger number gets a 400.'],
          ['id < $2', 'Continues exactly after the last entry that the app has.'],
          ['limit + 1', 'If one row more comes back, there is another page. This saves a second query.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestController
class HistoryController {

  record Entry(String id, String name, String photo) {}
  record Page(List<Entry> items, String nextCursor) {}

  private final JdbcClient db;

  HistoryController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/history")
  Page history(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "30") @Min(1) @Max(100) int limit,
      @RequestParam(defaultValue = "" + Long.MAX_VALUE) long after) {

    List<Entry> rows = db.sql("""
            SELECT id, name, photo FROM history
            WHERE user_id = :user AND id < :after
            ORDER BY id DESC
            LIMIT :limit
            """)
        .param("user", user.getSubject())
        .param("after", after)
        .param("limit", limit + 1)
        .query(Entry.class)
        .list();

    boolean hasMore = rows.size() > limit;
    List<Entry> items = hasMore ? rows.subList(0, limit) : rows;
    return new Page(items, hasMore ? items.getLast().id() : null);
  }
}`,
        notes: [
          ['@Min(1) @Max(100) int limit', 'Spring refuses other values with 400.'],
          ['"" + Long.MAX_VALUE', 'Without a cursor, start above every possible id.'],
          ['items.getLast().id()', 'The cursor for the next page.'],
        ],
      },
    ],
    keyPoints: ['Send lists in pages, with a cursor.', 'Send the address of an image, in the right size.', 'Let the server set a maximum.'],
    mistake: 'Loading everything "because we only have 50 entries". In two years there will be 5,000, and the old app is still installed on many phones. Add pages from the first version on.',
    challenge: 'Fill the table with 10,000 entries, and scroll through them in your app. Look at the memory in Xcode. Does it stay at the same level?',
    exercise: js('Write `pageOf(items, { after, limit })`. The items are sorted, with the newest first. Return `{ items, nextCursor }`: at most `limit` items that come after the item with the id `after`, and the id of the last one as the cursor, or `null` when there are no more.', `function pageOf(items, { after = null, limit }) {
  // your code here
}`, [
      ["pageOf([{ id: 5 }, { id: 4 }, { id: 3 }], { limit: 2 })", { items: [{ id: 5 }, { id: 4 }], nextCursor: 4 }, 'The first page'],
      ["pageOf([{ id: 5 }, { id: 4 }, { id: 3 }], { after: 4, limit: 2 })", { items: [{ id: 3 }], nextCursor: null }, 'The last page has no cursor'],
      ["pageOf([{ id: 6 }, { id: 5 }, { id: 4 }, { id: 3 }], { after: 4, limit: 2 })", { items: [{ id: 3 }], nextCursor: null }, 'A new entry at the top changes nothing'],
      ["pageOf([{ id: 2 }, { id: 1 }], { limit: 2 })", { items: [{ id: 2 }, { id: 1 }], nextCursor: null }, 'Exactly one full page'],
    ], `function pageOf(items, { after = null, limit }) {
  const start = after === null ? 0 : items.findIndex((item) => item.id === after) + 1;
  const page = items.slice(start, start + limit);
  const hasMore = items.length > start + limit;
  return { items: page, nextCursor: hasMore ? page.at(-1).id : null };
}`, 'Find out where the page starts. There is more only if the list is longer than the end of this page.'),
    questions: [
      q('Somebody adds an entry while you read page 1. What happens on page 2 with normal page numbers?', ['You see one entry a second time', 'The page is empty', 'The new entry appears there'], 'Everything has moved down by one. A cursor continues after the last entry that you have seen, so nothing is repeated.'),
      q('Why does the server ask the database for 31 rows when a page has 30?', ['To see whether there is another page', 'Because the first row contains the names', 'To have one more in case a row is broken'], 'If the extra row is there, the answer gets a cursor. The row itself is not sent.'),
      q('How should a list tell the app about its photos?', ['With the address of each photo', 'With the photos as text inside the JSON', 'With the names of the files on the server'], 'The app then loads only the photos on the screen, several at the same time, and can keep them for later.'),
    ],
  },
  {
    id: 'mb-11', trackId: 'mobile', tier: 'Advanced', minutes: 13,
    title: 'Work without a connection',
    summary: 'Make the app work offline: read from the phone, and sync with the server later.',
    read: [
      'A supermarket in a basement is the worst place for an app that needs a connection. And it is exactly where people use a shopping list. So turn the idea around. The app works with its own copy, and the network only keeps this copy up to date.',
      { h: 'The screen reads from the phone', p: 'The views show what is in the local database, for example in SwiftData. They never wait for the network. When something new arrives from the server, the app writes it into the local database, and the screen follows by itself.' },
      { h: 'Changes go into an outbox', p: 'When Mia ticks off the milk, the app saves two things together: the change itself, and a note that it still has to be sent. As soon as there is a connection, the app sends the notes in order, and deletes each one when the server has confirmed it. If a note is sent twice, no harm is done, as you saw in the lesson on bad connections.' },
      { h: 'Ask only for what is new', p: 'The app does not load everything again. It asks: "What has changed since my last visit?" The server answers with the changed items, and with the ids of the deleted ones. That is why the server marks a row as deleted instead of removing it. The answer also contains a marker for the next visit. It comes from the server, because the clock of a phone can be wrong.' },
      { h: 'Two people change the same thing', p: 'Mia renames "Milk" to "Oat milk", while Tom ticks it off. If each app sends only the field that has changed, both changes survive. If both rename the item, the last one wins. That is fine for a shopping list, and not for a bank account. Decide it for each kind of data.' },
    ],
    flow: {
      title: 'In the basement, and back in the street',
      steps: [
        ['app', 'copy', 'Tick off the milk', 'It works at once, without a connection.'],
        ['app', 'copy', 'A note: this has to be sent', 'Both are saved together, so the note cannot be forgotten.'],
        ['copy', 'server', 'PATCH /items/0b6f', 'The connection is back, and the app sends the note.'],
        ['server', 'copy', '200', 'The note is deleted.'],
        ['copy', 'server', 'GET /changes?since=...', 'What have the others done in the meantime?'],
        ['server', 'copy', '2 changed, 1 deleted, and a new marker', 'The screen updates by itself.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `@Model
final class LocalItem {
  @Attribute(.unique) var id: UUID
  var name: String
  var done: Bool

  init(id: UUID, name: String, done: Bool) {
    self.id = id
    self.name = name
    self.done = done
  }
}

// The outbox
@Model
final class PendingChange {
  var itemId: UUID
  var done: Bool
  var createdAt = Date.now

  init(itemId: UUID, done: Bool) {
    self.itemId = itemId
    self.done = done
  }
}

struct Changes: Decodable {
  let changed: [Item]
  let deleted: [UUID]
  let marker: String
}

struct ShoppingSync {
  let context: ModelContext
  let api: APIClient

  func setDone(_ item: LocalItem, _ done: Bool) throws {
    item.done = done
    context.insert(PendingChange(itemId: item.id, done: done))
    try context.save() // the change and its note, or neither
  }

  func sync() async throws {
    // 1. Send what is waiting, oldest first
    let waiting = FetchDescriptor<PendingChange>(
      sortBy: [SortDescriptor(\\.createdAt)])
    for change in try context.fetch(waiting) {
      let path = "items/\\(change.itemId)"
      let _: Item = try await api.send(
        path, method: "PATCH", body: ["done": change.done])
      context.delete(change)
      try context.save()
    }

    // 2. Get what is new
    let since = UserDefaults.standard.string(forKey: "marker")
    let query = since.map { [URLQueryItem(name: "since", value: $0)] } ?? []
    let news: Changes = try await api.send("changes", query: query)
    for item in news.changed {
      context.insert(LocalItem(id: item.id, name: item.name, done: item.done))
    }
    let deleted = news.deleted
    try context.delete(
      model: LocalItem.self, where: #Predicate { deleted.contains($0.id) })
    try context.save()
    UserDefaults.standard.set(news.marker, forKey: "marker")
  }
}`,
        notes: [
          ['@Attribute(.unique) var id', 'If an item with this id exists, inserting it again updates the old one.'],
          ['try context.save() // the change', 'The change and its note go into the database in one step.'],
          ['context.delete(change)', 'Only after the server has confirmed. If the app stops before that, the note is sent again.'],
          ['forKey: "marker"', 'Saved last. If something fails before, the app simply asks for the same changes again.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `app.get('/changes', async (req, res) => {
  const since = req.query.since ?? '1970-01-01T00:00:00Z';

  // Take the marker first. The overlap of 10 seconds catches changes that are
  // being saved right now.
  const times = await pool.query(
    "SELECT now() - interval '10 seconds' AS marker"
  );

  const { rows } = await pool.query(
    \`SELECT i.id, i.name, i.done, i.deleted_at
     FROM items i
     JOIN members m ON m.list_id = i.list_id
     WHERE m.user_id = $1 AND i.updated_at > $2\`,
    [req.userId, since]
  );

  const toItem = ({ id, name, done }) => ({ id, name, done });
  res.json({
    changed: rows.filter((row) => !row.deleted_at).map(toItem),
    deleted: rows.filter((row) => row.deleted_at).map((row) => row.id),
    marker: times.rows[0].marker,
  });
});`,
        notes: [
          ["interval '10 seconds'", 'Some changes come twice because of this. That does no harm, because the app only overwrites them with the same values.'],
          ['i.updated_at > $2', 'Every change sets this time, also when an item is deleted.'],
          ['row.deleted_at', 'A deleted item stays in the table for a while, so that every phone can hear about it.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestController
class ChangesController {

  record Row(UUID id, String name, boolean done, Instant deletedAt) {}
  record ItemDto(UUID id, String name, boolean done) {}
  record Changes(List<ItemDto> changed, List<UUID> deleted, Instant marker) {}

  private final JdbcClient db;

  ChangesController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/changes")
  Changes changes(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "1970-01-01T00:00:00Z") Instant since) {

    Instant marker = Instant.now().minusSeconds(10);

    List<Row> rows = db.sql("""
            SELECT i.id, i.name, i.done, i.deleted_at
            FROM items i
            JOIN members m ON m.list_id = i.list_id
            WHERE m.user_id = :user AND i.updated_at > :since
            """)
        .param("user", user.getSubject())
        .param("since", since.atOffset(ZoneOffset.UTC))
        .query(Row.class)
        .list();

    return new Changes(
        rows.stream().filter(r -> r.deletedAt() == null)
            .map(r -> new ItemDto(r.id(), r.name(), r.done())).toList(),
        rows.stream().filter(r -> r.deletedAt() != null)
            .map(Row::id).toList(),
        marker);
  }
}`,
        notes: [
          ['Instant.now().minusSeconds(10)', 'The marker, taken before the query and with some overlap.'],
          ['.param("since", since.atOffset(ZoneOffset.UTC))', 'The driver of PostgreSQL wants a time together with its offset.'],
          ['record Changes(', 'The same three fields as in Node.js.'],
        ],
      },
    ],
    keyPoints: ['The screen reads from the phone, and never from the network.', 'Every change waits in an outbox until the server confirms it.', 'The server tells the app what has changed, and what was deleted.'],
    mistake: 'Deleting rows on the server at once. A phone that was offline for a week still shows the deleted item, and nobody tells it. Mark the row as deleted, and remove it for good after a few months.',
    challenge: 'Take two devices, or two Simulators. Switch one of them to flight mode, and change the same list on both. Then connect it again. Is the result what you expected?',
    exercise: js('Write `applyNews(local, news, pending)`. It returns the new local list. First take over the `changed` items: replace those with the same id, and add new ones at the end. Then remove the `deleted` ids. Finally, apply your own `pending` changes again, so that a tick that was not sent yet does not disappear.', `function applyNews(local, news, pending) {
  // your code here
}`, [
      ["applyNews([{ id: 1, name: 'Milk', done: false }], { changed: [{ id: 1, name: 'Oat milk', done: false }, { id: 2, name: 'Bread', done: false }], deleted: [] }, [])", [{ id: 1, name: 'Oat milk', done: false }, { id: 2, name: 'Bread', done: false }], 'One item was renamed, and one is new'],
      ["applyNews([{ id: 1, name: 'Milk', done: false }, { id: 2, name: 'Bread', done: false }], { changed: [], deleted: [1] }, [])", [{ id: 2, name: 'Bread', done: false }], 'Somebody deleted the milk'],
      ["applyNews([{ id: 1, name: 'Milk', done: true }], { changed: [{ id: 1, name: 'Oat milk', done: false }], deleted: [] }, [{ id: 1, done: true }])", [{ id: 1, name: 'Oat milk', done: true }], 'My tick survives, although it was not sent yet'],
    ], `function applyNews(local, news, pending) {
  const items = new Map(local.map((item) => [item.id, item]));
  for (const item of news.changed) items.set(item.id, item);
  for (const id of news.deleted) items.delete(id);
  for (const { id, done } of pending) {
    if (items.has(id)) items.set(id, { ...items.get(id), done });
  }
  return [...items.values()];
}`, 'A Map with the ids as keys makes each of the three steps a single line. It also keeps the order.'),
    questions: [
      q('Where do the views get their data in an app that works offline?', ['From the local database', 'From the last answer of the server', 'From the outbox'], 'That is why the app opens at once, with or without a connection.'),
      q('Why does the server send the ids of deleted items?', ['The phone cannot know otherwise that they are gone', 'So that the app can offer to restore them', 'Because every answer needs a list of ids'], 'A missing row looks the same as a row that has not changed. The server has to say it.'),
      q('Why does the marker come from the server, and not from the clock of the phone?', ['The clock of a phone can be wrong', 'iOS does not allow apps to read the time', 'The server is always in the same time zone'], 'If the phone is five minutes ahead, it would never hear about the changes of these five minutes.'),
    ],
  },
  {
    id: 'mb-12', trackId: 'mobile', tier: 'Advanced', minutes: 11,
    title: 'Photos and other large files',
    summary: 'Upload directly to a storage service, with a permission from your server.',
    read: [
      'A photo from an iPhone has several megabytes. If every photo travels through your API server, each one keeps a connection busy for a long time. Send large files directly to a storage service that is made for them, such as Amazon S3, or one of the many that work in the same way.',
      { h: 'Ask first, then upload', p: 'The app asks your server: "I want to upload a photo for this item." The server checks who is asking, and creates a signed address. It allows one kind of file at exactly one place, for five minutes. The app sends the photo there, and then tells your server that it has arrived.' },
      { h: 'Make it smaller', p: 'Nobody needs 12 megapixels for a shopping list. Let the app scale the photo to about 1,600 pixels before the upload. It is faster, it is cheaper, and it works with a weak connection. The new image also no longer contains hidden details, such as the place where the photo was taken.' },
      { h: 'When people leave the app', p: 'A normal upload stops soon after somebody leaves the app. For large files, use a background session. iOS then takes over the upload and finishes it while your app is asleep.' },
      { h: 'Do not trust the file', p: 'Choose the name on the server, and allow only the types that you expect. After the upload, check on the server what has really arrived, and how large it is. Create the small versions in a job in the background, and show only those.' },
    ],
    flow: {
      title: 'A photo takes the direct way',
      steps: [
        ['app', 'server', 'POST /items/0b6f/photo', 'May I upload a photo for this item?'],
        ['server', 'app', 'A signed address', 'Valid for five minutes, for one image at one place.'],
        ['app', 'storage', 'PUT, with the photo', 'The large file does not touch your server.'],
        ['storage', 'app', '200'],
        ['app', 'server', 'PUT /items/0b6f/photo', 'The photo has arrived. The server checks it and saves its name.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct UploadTicket: Decodable {
  let url: URL
  let key: String
}

func upload(_ photo: UIImage, for itemId: UUID, api: APIClient) async throws {
  // 1. Smaller, and without the place where it was taken
  let old = photo.size
  let scale = min(1, 1600 / max(old.width, old.height))
  let size = CGSize(width: old.width * scale, height: old.height * scale)
  guard let small = await photo.byPreparingThumbnail(ofSize: size),
        let data = small.jpegData(compressionQuality: 0.8)
  else { throw PhotoError.unreadable }

  // 2. Ask your server for a signed address
  let path = "items/\\(itemId)/photo"
  let ticket: UploadTicket = try await api.send(path, method: "POST")

  // 3. Send the photo directly to the storage
  var request = URLRequest(url: ticket.url)
  request.httpMethod = "PUT"
  request.setValue("image/jpeg", forHTTPHeaderField: "Content-Type")
  let (_, response) = try await URLSession.shared.upload(
    for: request, from: data)
  let status = (response as? HTTPURLResponse)?.statusCode
  guard status == 200 else { throw PhotoError.notUploaded }

  // 4. Tell your server that it has arrived
  let body = ["key": ticket.key]
  let _: Item = try await api.send(path, method: "PUT", body: body)
}`,
        notes: [
          ['byPreparingThumbnail(ofSize: size)', 'Scales the photo without blocking the screen.'],
          ['jpegData(compressionQuality: 0.8)', 'Writes a new file. The hidden details of the old one are gone.'],
          ['"image/jpeg"', 'Has to match the type that the server has signed.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const storage = new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' });

app.post('/items/:id/photo', async (req, res) => {
  await checkMember(req.userId, req.params.id);

  // Never use a name from outside
  const key = \`photos/\${crypto.randomUUID()}.jpg\`;
  const command = new PutObjectCommand({
    Bucket: 'shopping-photos',
    Key: key,
    ContentType: 'image/jpeg',
  });
  const url = await getSignedUrl(storage, command, {
    expiresIn: 300,
    signableHeaders: new Set(['content-type']),
  });

  res.status(201).json({ url, key });
});`,
        notes: [
          ["requestChecksumCalculation: 'WHEN_REQUIRED'", 'Otherwise the address also contains the checksum of an empty file, and some storage services then refuse the photo.'],
          ['await checkMember(', 'The permission is checked here. Whoever has the address can upload.'],
          ['expiresIn: 300', 'The address is worthless after five minutes.'],
          ["signableHeaders: new Set(['content-type'])", 'Makes the type part of the signature, so that nobody can upload something else.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestController
class PhotoController {

  record UploadTicket(String url, String key) {}

  private final S3Presigner presigner;

  PhotoController(S3Presigner presigner) {
    this.presigner = presigner;
  }

  @PostMapping("/items/{id}/photo")
  @PreAuthorize("@items.canChange(#id, authentication.name)")
  @ResponseStatus(HttpStatus.CREATED)
  UploadTicket ticket(@PathVariable UUID id) {
    String key = "photos/" + UUID.randomUUID() + ".jpg";
    var signed = presigner.presignPutObject(request -> request
        .signatureDuration(Duration.ofMinutes(5))
        .putObjectRequest(put -> put
            .bucket("shopping-photos")
            .key(key)
            .contentType("image/jpeg")));
    return new UploadTicket(signed.url().toString(), key);
  }
}`,
        notes: [
          ['S3Presigner presigner', 'Part of the AWS library for Java. It creates signed addresses without calling Amazon.'],
          ['@PreAuthorize(', 'The same check as in Node.js: only members of the list.'],
          ['Duration.ofMinutes(5)', 'After that, the app has to ask again.'],
        ],
      },
    ],
    keyPoints: ['Large files go directly to the storage, and not through your API.', 'Your server gives the permission, for one place and a short time.', 'Scale photos down on the phone.'],
    mistake: 'Putting the keys of your storage into the app, to save one request. Then everybody can read, change and delete all files.',
    challenge: 'Take a photo with your phone, and look at the size of the file before and after scaling it to 1,600 pixels. How long does each take with a slow connection?',
    exercise: fill('Start an upload that iOS finishes while your app is asleep.', `// Create this session once, and keep it
let settings = URLSessionConfiguration.⟦background⟧(withIdentifier: "photos")
let session = URLSession(⟦configuration⟧: settings, delegate: delegate, delegateQueue: nil)

func startUpload(of file: URL, with ticket: UploadTicket) {
  var request = URLRequest(url: ticket.⟦url⟧)
  request.httpMethod = "⟦PUT⟧"
  request.setValue("⟦image/jpeg⟧", forHTTPHeaderField: "Content-Type")

  // A background upload needs a file, and not data in memory
  session.⟦uploadTask⟧(with: request, fromFile: ⟦file⟧).⟦resume()⟧
}`, 'A new task does nothing until you start it.', 'swift'),
    questions: [
      q('Why does the app not send photos through your API server?', ['They would keep its connections busy for a long time', 'An API can receive only text', 'Apple does not allow it'], 'A storage service is made for large files. Your server only decides who may upload what.'),
      q('What protects a signed address from misuse?', ['It allows one place and one type of file, for a short time', 'Only iPhones can open it', 'It contains the password of the user'], 'Even if somebody gets hold of it, there is little to do with it, and soon nothing.'),
      q('Why does the server choose the name of the file?', ['A name from outside could overwrite the file of somebody else', 'iPhone photos have no names', 'The storage accepts only numbers as names'], 'A random name also cannot be guessed.'),
    ],
  },
  {
    id: 'mb-13', trackId: 'mobile', tier: 'Advanced', minutes: 12,
    title: 'Push notifications',
    summary: 'Reach a phone in a pocket: from your server to Apple, and from Apple to the app.',
    read: [
      'A phone in a pocket does not keep asking your server for news. iOS does not allow it, because it would empty the battery. Instead, every iPhone keeps a single connection to Apple. If you have news, you tell Apple, and Apple tells the phone.',
      { h: 'The address of a phone', p: 'When your app registers for push, Apple gives it a device token. That is the address of your app on this one phone. The app sends the token to your server, which saves it for this person. One person can have several devices, so save a list. A token can change, so send it again at every start of the app.' },
      { h: 'Ask at the right moment', p: 'iOS asks people for permission only once. If they say no, they have to look for the switch in the settings. So do not ask at the first start. Ask when the reason is clear, for example right after somebody has joined a shared list.' },
      { h: 'A hint, and not a delivery', p: 'Apple does its best, but promises nothing. If a phone was switched off for a while, perhaps only the latest message arrives. So a push says "there is something new on list 7", and the app then loads the truth from your server.' },
      { h: 'What goes in', p: 'The message is a small piece of JSON, at most 4 KB. It appears on the lock screen, where others can read it. Keep private details out of it.' },
      { h: 'Clean up', p: 'When the app was deleted from a phone, Apple answers with the status 410. Remove this token at once. Remove it also when somebody signs out. Otherwise the next person who uses the phone reads the messages.' },
    ],
    insight: 'Builds from Xcode use Apple\'s test server, `api.sandbox.push.apple.com`. TestFlight and the App Store use the real one. A token works only with the server that it belongs to. If you see `BadDeviceToken`, you have most likely mixed them up.',
    flow: {
      title: 'From Mia\'s phone to Tom\'s pocket',
      names: { app: 'Tom\'s phone', other: 'Mia\'s phone' },
      steps: [
        ['app', 'apple', 'Register for push', 'The app on Tom\'s phone asks for its address.'],
        ['apple', 'app', 'The device token'],
        ['app', 'server', 'PUT /devices/a1b2...', 'The server saves the token for Tom.'],
        ['other', 'server', 'POST /lists/7/items', 'Later, Mia adds milk on her own phone.'],
        ['server', 'apple', 'A push for a1b2...', 'After the milk is saved, in the background.'],
        ['apple', 'app', '"Milk is on the list"', 'Tom\'s phone shows it, even if the app is closed.'],
        ['app', 'server', 'GET /changes', 'Tom taps on it, and the app loads the real data.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `// Call this when the reason is clear, for example after joining a list
@MainActor
func askForPush() async throws {
  let center = UNUserNotificationCenter.current()
  let allowed = try await center.requestAuthorization(
    options: [.alert, .sound, .badge])
  if allowed { UIApplication.shared.registerForRemoteNotifications() }
}

struct Device: Decodable {
  let token: String
}

final class AppDelegate: NSObject, UIApplicationDelegate {
  // Apple answers with the address of this app on this phone
  func application(
    _ application: UIApplication,
    didRegisterForRemoteNotificationsWithDeviceToken token: Data
  ) {
    let text = token.map { String(format: "%02x", $0) }.joined()
    Task {
      let _: Device = try await api.send("devices/\\(text)", method: "PUT")
    }
  }
}

@main
struct ShoppingApp: App {
  @UIApplicationDelegateAdaptor private var delegate: AppDelegate

  var body: some Scene {
    WindowGroup { ContentView() }
  }
}`,
        notes: [
          ['center.requestAuthorization(', 'Shows the question of iOS. It appears only once.'],
          ['registerForRemoteNotifications()', 'Asks Apple for the device token.'],
          ['String(format: "%02x", $0)', 'Writes the token as letters and digits, which is the form that Apple expects from your server.'],
          ['@UIApplicationDelegateAdaptor', 'SwiftUI has no way of its own to receive the token, so it needs this older part.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `import { once } from 'node:events';
import { connect } from 'node:http2';
import { importPKCS8, SignJWT } from 'jose';

// The content of the .p8 file from Apple
const key = await importPKCS8(process.env.APNS_KEY, 'ES256');
const apple = connect('https://api.push.apple.com');

// Apple accepts such a token for one hour, so make a new one every 40 minutes
let signed = { at: 0 };
async function providerToken() {
  if (Date.now() - signed.at > 40 * 60_000) {
    const text = await new SignJWT()
      .setProtectedHeader({ alg: 'ES256', kid: process.env.APNS_KEY_ID })
      .setIssuer(process.env.APPLE_TEAM_ID)
      .setIssuedAt()
      .sign(key);
    signed = { text, at: Date.now() };
  }
  return signed.text;
}

export async function sendPush(deviceToken, text, listId) {
  const request = apple.request({
    ':method': 'POST',
    ':path': \`/3/device/\${deviceToken}\`,
    authorization: \`bearer \${await providerToken()}\`,
    'apns-topic': 'com.example.shopping',
    'apns-push-type': 'alert',
    'apns-collapse-id': \`list-\${listId}\`,
  });
  const aps = { alert: text, sound: 'default' };
  request.end(JSON.stringify({ aps, listId }));

  const [headers] = await once(request, 'response');
  request.resume();
  return headers[':status']; // 200: sent. 410: delete this device token
}`,
        notes: [
          ["connect('https://api.push.apple.com')", 'Apple speaks only HTTP/2. Keep this one connection open for all messages. In production, also open a new one when it closes, or use a library that does.'],
          ["'apns-topic': 'com.example.shopping'", 'The bundle id of your app.'],
          ["'apns-collapse-id'", 'Several messages about the same list replace each other on the lock screen.'],
          ['aps = { alert: text', 'The part that iOS understands. Everything next to `aps` is for your app.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `// With the library Pushy, which looks after the connection and the token
@Component
class TellMembers {

  private final ApnsClient apple;
  private final DeviceRepository devices;

  TellMembers(ApnsClient apple, DeviceRepository devices) {
    this.apple = apple;
    this.devices = devices;
  }

  @Async
  @TransactionalEventListener
  public void on(ItemAdded event) {
    String payload = new SimpleApnsPayloadBuilder()
        .setAlertBody(event.name() + " is on the list")
        .setSound("default")
        .addCustomProperty("listId", event.listId())
        .build();

    for (String token : devices.tokensOfMembers(event.listId())) {
      var push = new SimpleApnsPushNotification(
          token, "com.example.shopping", payload);
      apple.sendNotification(push).thenAccept(answer -> {
        if (answer.getStatusCode() == 410) devices.delete(token);
      });
    }
  }
}

@Configuration
class PushConfig {

  @Bean
  ApnsClient apple(
      @Value("\${apns.key-file}") File key,
      @Value("\${apns.team-id}") String teamId,
      @Value("\${apns.key-id}") String keyId) throws Exception {
    return new ApnsClientBuilder()
        .setApnsServer(ApnsClientBuilder.PRODUCTION_APNS_HOST)
        .setSigningKey(ApnsSigningKey.loadFromPkcs8File(key, teamId, keyId))
        .build();
  }
}`,
        notes: [
          ['@TransactionalEventListener', 'Runs after the item is saved, as in the lesson on events.'],
          ['answer.getStatusCode() == 410', 'The app is no longer on this phone, so forget the token.'],
          ['PRODUCTION_APNS_HOST', 'For builds from Xcode, use `DEVELOPMENT_APNS_HOST`.'],
        ],
      },
    ],
    keyPoints: ['Your server tells Apple, and Apple tells the phone.', 'A push is only a hint. The data comes from your server.', 'Delete tokens that Apple refuses with 410.'],
    mistake: 'Sending the push while the item is being saved. If saving fails, five phones show something that does not exist. And if Apple is slow, the person who has added the item waits.',
    challenge: 'Send your first push without any server: Apple has a Push Notifications Console for developers. Copy the device token of your phone from Xcode, and try it.',
    exercise: fill('Complete the request that tells Apple about new bread on list 7.', `const request = apple.request({
  ':method': '⟦POST⟧',
  ':path': \`/3/device/\${⟦deviceToken⟧}\`,
  authorization: \`bearer \${await providerToken()}\`,
  '⟦apns-topic⟧': 'com.example.shopping',
  'apns-push-type': '⟦alert⟧',
});

request.end(JSON.stringify({
  ⟦aps⟧: { alert: 'Bread is on the list', sound: 'default' },
  ⟦listId⟧: 7,
}));

const [headers] = await once(request, 'response');
if (headers[':status'] === ⟦410⟧) await devices.delete(deviceToken);`, 'The part for iOS has a fixed name with three letters. Your own fields stand next to it.', 'js'),
    questions: [
      q('Who delivers a push message to the phone?', ['Apple, on behalf of your server', 'Your server, over a direct connection', 'The app, which asks every few minutes'], 'Your server sends the message and the device token to Apple. The rest is Apple\'s job.'),
      q('Tom\'s phone was off for a day, and 20 items were added. What can you rely on?', ['On nothing, so the app loads the list when it opens', 'On all 20 messages, in the right order', 'On the first message, but not on the others'], 'Push is a hint. The truth is on your server, and the app has to ask for it.'),
      q('Apple answers with 410 for a device token. What do you do?', ['Delete this token', 'Send the message again', 'Create a new key at Apple'], 'The app is no longer installed there. More attempts would only waste time.'),
    ],
  },
  {
    id: 'mb-14', trackId: 'mobile', tier: 'Advanced', minutes: 12,
    title: 'Live updates on the screen',
    summary: 'Show a change on every open phone within a second.',
    read: [
      'Mia and Tom walk through the same shop with the same list. When Mia ticks off the bread, Tom should see it a second later. The app could ask every second. It is better if the server tells it.',
      { h: 'Three ways', p: 'With polling, the app asks again and again. It is simple, and good enough if a minute late is early enough. With Server-Sent Events, SSE for short, the app asks once, and the server keeps the answer open and adds a few lines whenever something happens. WebSockets are open in both directions, for chats and games. For a shared list, SSE is enough, because changes travel to the server as normal requests.' },
      { h: 'Live and push belong together', p: 'A live connection works only while the app is open. Soon after you leave it, iOS puts the app to sleep, and the connection ends. A push reaches a sleeping app. So use live updates for the screen, and push for the pocket.' },
      { h: 'Catch up after every gap', p: 'Connections break all the time. Each time the app connects, it first asks for what it has missed, as in the lesson on working without a connection. After that, it listens.' },
      { h: 'More than one server', p: 'Mia\'s phone is connected to server A, and Tom\'s to server B. When Mia\'s change reaches A, B has to hear about it too. A messenger between the servers does this, for example Redis, or `LISTEN` and `NOTIFY` in PostgreSQL. It even works if A runs Node.js and B runs Spring Boot.' },
    ],
    flow: {
      title: 'One change, two phones, two servers',
      names: { app: 'Tom\'s phone', other: 'Mia\'s phone' },
      steps: [
        ['app', 'node', 'GET /lists/7/events', 'Tom opens the list. The answer stays open.'],
        ['other', 'spring', 'PATCH /items/0b6f', 'Mia ticks off the bread. Her phone happens to talk to the other server.'],
        ['spring', 'db', 'UPDATE, and NOTIFY', 'The change is saved, and announced to all servers.'],
        ['db', 'node', 'item_changed', 'Node.js listens for such messages.'],
        ['node', 'app', 'data: { "name": "Bread", "done": true }', 'One more line in the open answer, and the bread is crossed out on Tom\'s screen.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `@MainActor
func listen(to listId: Int, onChange: (Item) -> Void) async throws {
  let url = Backend.url.appending(path: "lists/\\(listId)/events")
  var request = URLRequest(url: url)
  request.setValue("text/event-stream", forHTTPHeaderField: "Accept")

  let (bytes, _) = try await URLSession.shared.bytes(for: request)
  for try await line in bytes.lines {
    guard line.hasPrefix("data: ") else { continue }
    let json = Data(line.dropFirst(6).utf8)
    onChange(try JSONDecoder().decode(Item.self, from: json))
  }
}

struct LiveListView: View {
  let listId: Int
  let store: ShoppingStore
  @Environment(\\.scenePhase) private var phase

  var body: some View {
    ShoppingView(store: store)
      .task(id: phase) {
        guard phase == .active else { return }
        while !Task.isCancelled {
          // Catch up, then listen. After a break, wait and start again.
          await store.load()
          try? await listen(to: listId) { item in store.update(item) }
          try? await Task.sleep(for: .seconds(2))
        }
      }
  }
}`,
        notes: [
          ['URLSession.shared.bytes(for: request)', 'Gives you the answer piece by piece, while it is still open.'],
          ['for try await line in bytes.lines', 'Waits for the next line. It can take a second or an hour.'],
          ['.task(id: phase)', 'Starts again whenever the app comes to the front, and stops when it leaves.'],
          ['await store.load()', 'Everything that happened while nobody was listening.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `const openLists = new Map(); // list id -> all open answers

app.get('/lists/:listId/events', async (req, res) => {
  const { listId } = req.params;
  await checkMember(req.userId, listId);

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
  });
  res.write(': connected\\n\\n');

  const listeners = openLists.get(listId) ?? new Set();
  openLists.set(listId, listeners.add(res));
  const heartbeat = setInterval(() => res.write(': still here\\n\\n'), 25_000);

  res.on('close', () => {
    clearInterval(heartbeat);
    listeners.delete(res);
  });
});

// One connection that hears about the changes of all servers
const messenger = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});
await messenger.connect();
await messenger.query('LISTEN item_changed');

messenger.on('notification', ({ payload }) => {
  const { listId, item } = JSON.parse(payload);
  for (const res of openLists.get(String(listId)) ?? []) {
    res.write(\`data: \${JSON.stringify(item)}\\n\\n\`);
  }
});`,
        notes: [
          ["'Content-Type': 'text/event-stream'", 'Tells the other side that this answer does not end.'],
          ["': still here\\n\\n'", 'A line that starts with a colon is ignored. It keeps the connection from being closed because it is so quiet.'],
          ["res.on('close'", 'The phone is gone, so forget this answer. Otherwise the memory fills up.'],
          ["'LISTEN item_changed'", 'PostgreSQL now tells this server about every message with this name.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@Service
class ItemChanges {

  private final JdbcClient db;
  private final JsonMapper json;

  ItemChanges(JdbcClient db, JsonMapper json) {
    this.db = db;
    this.json = json;
  }

  @Transactional
  public ItemDto setDone(UUID id, boolean done) {
    ItemRow row = db.sql("""
            UPDATE items SET done = :done, updated_at = now() WHERE id = :id
            RETURNING id, list_id, name, done
            """)
        .param("id", id)
        .param("done", done)
        .query(ItemRow.class)
        .single();

    var item = new ItemDto(row.id(), row.name(), row.done());
    String message = json.writeValueAsString(
        Map.of("listId", row.listId(), "item", item));

    // Sent to all servers, but only if the transaction succeeds
    db.sql("SELECT pg_notify('item_changed', :message)")
        .param("message", message)
        .query()
        .singleRow();
    return item;
  }

  record ItemRow(UUID id, long listId, String name, boolean done) {}
}`,
        notes: [
          ["pg_notify('item_changed', :message)", 'PostgreSQL delivers the message to every server that listens, also to Node.js.'],
          ['@Transactional', 'The message goes out only together with the change.'],
          ['JsonMapper json', 'Spring Boot prepares it for you. A message can have up to 8,000 bytes, so send only what is needed.'],
        ],
      },
    ],
    insight: 'Spring Boot can also hold the open connections itself, with a class called `SseEmitter`. The example splits the work on purpose, to show that the two servers can work on the same data.',
    keyPoints: ['SSE is one answer that stays open.', 'Live for the open screen, push for the pocket.', 'Connect, catch up, listen, and start again after every gap.'],
    mistake: 'Relying on the live connection alone. A phone that was in a tunnel for one minute has missed everything in that minute, and nobody tells it. Always load the current state after connecting.',
    challenge: 'Open the list on two Simulators, and connect one of them to Node.js and the other to Spring Boot. Tick something off. How long does it take until the other one shows it?',
    exercise: js('Write `parseEvents(text)`, which reads the text of such an open answer. Events are separated by an empty line. Lines that start with a colon are ignored. Return a list of `{ event, data }`. If there is no line with `event:`, its name is "message". Skip blocks without data.', `function parseEvents(text) {
  // your code here
}`, [
      ["parseEvents('event: item\\ndata: {\"id\":1}\\n\\n')", [{ event: 'item', data: '{"id":1}' }], 'One event with a name'],
      ["parseEvents(': connected\\n\\ndata: a\\n\\ndata: b\\n\\n')", [{ event: 'message', data: 'a' }, { event: 'message', data: 'b' }], 'A comment, and two events without a name'],
      ["parseEvents(': still here\\n\\n')", [], 'Only a sign of life'],
    ], `function parseEvents(text) {
  const events = [];
  for (const block of text.split('\\n\\n')) {
    let event = 'message';
    let data = null;
    for (const line of block.split('\\n')) {
      if (line.startsWith('event: ')) event = line.slice(7);
      if (line.startsWith('data: ')) data = line.slice(6);
    }
    if (data !== null) events.push({ event, data });
  }
  return events;
}`, 'Split the text at the empty lines first. Then go through the lines of each block.'),
    questions: [
      q('The app is in the pocket, and somebody changes the list. How does the phone find out?', ['Through a push message', 'Through the open SSE connection', 'Through a WebSocket'], 'iOS puts the app to sleep soon after you leave it, and its connections end. Only Apple can still reach the phone.'),
      q('What does the app do first when it connects again after a break?', ['It loads what it has missed', 'It waits for the next event', 'It deletes the local data'], 'Nobody repeats the events that happened during the gap.'),
      q('You have four servers. Why do they need a messenger such as `NOTIFY` or Redis?', ['A change on one server has to reach phones on the others', 'A phone can only connect to all four at once', 'PostgreSQL allows only one server at a time'], 'Each server knows only the phones that are connected to itself.'),
    ],
  },
];
