import { q, fill, js } from './helpers.js';

// Mobile + backend, level 2: sign people in, and stay calm when something goes wrong.
export const TRUST_LESSONS = [
  {
    id: 'mb-6', trackId: 'mobile', tier: 'Intermediate', minutes: 12,
    title: 'Sign in from an app',
    summary: 'Get a token without ever seeing the password, keep it safe, and check it on both servers.',
    read: [
      'On a website, the browser looks after the sign-in: it keeps a cookie and sends it along. An app has to do this itself. The good news is that the work for the server is always the same. On every request, it checks a token.',
      { h: 'Let a specialist ask for the password', p: 'You can build your own sign-in, or use a service that speaks OpenID Connect, the common standard for this. There are many, for example Keycloak, Auth0 and Amazon Cognito. Your app opens the page of the service in a secure browser window that belongs to iOS. It never sees the password. Passkeys and sign-in in two steps then work without any extra code in your app.' },
      { h: 'First a code, then two tokens', p: 'After the sign-in, the browser sends the person back to the app with a short code. The app exchanges this code for two tokens. The access token opens your API, and is valid for a few minutes. The refresh token is valid for weeks, and has only one job: to get new access tokens. A method called PKCE makes sure that nobody else can use the code on its way.' },
      { h: 'Where to keep them', p: 'Store tokens in the Keychain. It is encrypted, and other apps cannot read it. `UserDefaults` is a normal file for settings, and it can end up in an unencrypted backup.' },
      { h: 'Both servers can check the token', p: 'The service signs each token with a private key. The matching public key is on the internet. Node.js and Spring Boot download it once, and can then check every token by themselves. They look at four things: the signature, who issued the token, for whom it was made, and whether it has expired.' },
    ],
    insight: 'Two rules of the App Store surprise many people. If they can create an account in your app, they must also be able to delete it there. And if you offer a sign-in with Google or Facebook, you must offer a second one that collects very little data, such as Sign in with Apple.',
    flow: {
      title: 'From the button to the first answer',
      steps: [
        ['app', 'signin', 'Open the sign-in page', 'iOS shows it in a secure window. The app cannot read what is typed.'],
        ['signin', 'app', 'A short code', 'The browser sends the person back to the app.'],
        ['app', 'signin', 'The code, and a secret proof', 'Only the app that has started the sign-in knows this proof. That is PKCE.'],
        ['signin', 'app', 'Access token and refresh token', 'The app puts them into the Keychain.'],
        ['app', 'server', 'GET /lists, with the access token', 'From now on, the token travels with every request.'],
        ['server', 'server', 'Check the token', 'Signature, issuer, audience and expiry. This needs no database.'],
        ['server', 'app', '200, and the lists of this person'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct SignInButton: View {
  @Environment(\\.webAuthenticationSession) private var browser
  let service: SignInService // knows the address, and does PKCE

  var body: some View {
    Button("Sign in") {
      Task {
        let page = service.startPage()
        let answer = try await browser.authenticate(
          using: page, callbackURLScheme: "shopping")
        let tokens = try await service.exchangeCode(in: answer)
        try Keychain.save(tokens.refresh, as: "refresh-token")
      }
    }
  }
}

enum Keychain {
  static func save(_ text: String, as name: String) throws {
    var item: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrAccount as String: name,
    ]
    SecItemDelete(item as CFDictionary) // remove the old value

    item[kSecValueData as String] = Data(text.utf8)
    item[kSecAttrAccessible as String] =
      kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    let status = SecItemAdd(item as CFDictionary, nil)
    guard status == errSecSuccess else { throw KeychainError(status: status) }
  }
}`,
        notes: [
          ['await browser.authenticate(', 'Opens the secure window, and waits until the person comes back.'],
          ['callbackURLScheme: "shopping"', 'The page ends with a link such as `shopping://signed-in?code=...`, which leads back to your app.'],
          ['kSecClassGenericPassword', 'The Keychain is an old interface, and it looks like one. Write it once, and never look at it again.'],
          ['ThisDeviceOnly', 'The token does not move to another phone with a backup.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `import { createRemoteJWKSet, jwtVerify } from 'jose';

// Downloads the public keys of the sign-in service, and remembers them
const keys = createRemoteJWKSet(
  new URL('https://login.example.com/.well-known/jwks.json')
);

export async function requireUser(req, res, next) {
  const token = req.get('Authorization')?.replace('Bearer ', '') ?? '';
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: 'https://login.example.com',
      audience: 'shopping-api',
    });
    req.userId = payload.sub;
  } catch {
    return res.status(401).json({ title: 'Please sign in', status: 401 });
  }
  next();
}`,
        notes: [
          ['createRemoteJWKSet(', 'Loads new keys by itself when the service changes them.'],
          ["audience: 'shopping-api'", 'Refuses tokens that were made for another API of the same service.'],
          ['req.userId = payload.sub', 'From here on, every route knows who is asking.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `// In application.yaml, below spring.security.oauth2.resourceserver.jwt:
//   issuer-uri: https://login.example.com
//   audiences: shopping-api

@Configuration
class SecurityConfig {

  @Bean
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable())
        .sessionManagement(session -> session
            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(rules -> rules.anyRequest().authenticated())
        .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))
        .build();
  }
}

@RestController
class MeController {

  @GetMapping("/me")
  Map<String, String> me(@AuthenticationPrincipal Jwt token) {
    return Map.of("userId", token.getSubject());
  }
}`,
        notes: [
          ['issuer-uri: https://login.example.com', 'With this line, Spring finds the public keys and checks signature, issuer and expiry.'],
          ['csrf.disable()', 'This protection is for cookies. An app sends a header instead.'],
          ['@AuthenticationPrincipal Jwt token', 'The checked token of the person who is asking.'],
        ],
      },
    ],
    keyPoints: ['The app never sees the password.', 'Tokens belong in the Keychain.', 'Both servers check the signature, the issuer, the audience and the expiry.'],
    mistake: 'Showing the sign-in page in a web view inside your app. The app could then read the password, and saved passwords and passkeys often do not work there. Use the secure window of the system.',
    challenge: 'Create a free test account at a sign-in service, and connect one of your servers to it. Then change a single letter in the token. What does your server answer?',
    exercise: fill('Protect a Node.js route, so that only people with a good token get through.', `export async function requireUser(req, res, next) {
  const token = req.get('⟦Authorization⟧')?.replace('⟦Bearer⟧ ', '') ?? '';
  try {
    const { payload } = await ⟦jwtVerify⟧(token, keys, {
      ⟦issuer⟧: 'https://login.example.com',
      ⟦audience⟧: 'shopping-api',
    });
    req.userId = payload.⟦sub⟧;
  } catch {
    return res.status(⟦401⟧).json({ title: 'Please sign in', status: 401 });
  }
  ⟦next()⟧;
}`, 'Check who made the token, and for whom. Then pass the request on.', 'js'),
    questions: [
      q('Where should an app store its refresh token?', ['In the Keychain', 'In UserDefaults', 'In a text file in the app folder'], 'The Keychain is encrypted and made for secrets. The other two are normal files.'),
      q('How can Node.js check a token without asking the sign-in service each time?', ['With the public key of the service', 'With the password of the person', 'By comparing it with the last token'], 'Only the service can sign with the private key, but everybody can check the signature with the public one.'),
      q('What is the difference between 401 and 403?', ['401: I do not know who you are. 403: I know you, but you may not do this', '401: the server is down. 403: the address does not exist', '401 is for apps, and 403 is for websites'], 'After a 401, the app gets a new token or shows the sign-in. After a 403, a new token would not help.'),
    ],
  },
  {
    id: 'mb-7', trackId: 'mobile', tier: 'Intermediate', minutes: 11,
    title: 'Keep people signed in',
    summary: 'Get a new token without anybody noticing, and only once at a time.',
    read: [
      'An access token expires after a few minutes, on purpose. If somebody steals it, it is soon worthless. But nobody wants to sign in every quarter of an hour. So the app gets a new one in the background.',
      { h: '401 means: get a new token', p: 'When the token has expired, the server answers with 401. The app then sends the refresh token to the sign-in service, receives a new pair, and repeats the request once. If that fails too, it shows the sign-in page. It never tries in a loop.' },
      { h: 'Five requests at the same moment', p: 'When an app opens, it often sends several requests at once. If the token has expired, all five get a 401, and all five ask for a new token. But a refresh token works only once. The second use looks like a thief, so the service ends the whole session. The person is signed out for no visible reason. This bug is common, and hard to find.' },
      { h: 'Only one refresh at a time', p: 'The first request starts the refresh, and all others wait for its result. In Swift, an actor is made for this. It protects its data, and it can keep the running task and hand it to everybody who asks.' },
      { h: 'Why a refresh token works only once', p: 'This is called rotation. With every refresh, the old token becomes invalid and a new one arrives. If somebody uses an old one again, then either the app or a thief has a copy. The service cannot know which, so it ends the session for both.' },
      { h: 'Signing out', p: 'Delete the tokens from the Keychain, tell the server to end the session, and remove the phone from the list for push messages. Otherwise the next person who uses this phone gets the messages of the last one.' },
    ],
    flow: {
      title: 'Two requests, one refresh',
      steps: [
        ['app', 'server', 'GET /lists and GET /me', 'Two requests at once. Their token has expired.'],
        ['server', 'app', '401, twice'],
        ['app', 'app', 'Only one refresh starts', 'The second request waits for the result of the first.'],
        ['app', 'signin', 'The refresh token', 'It works only once.'],
        ['signin', 'app', 'A new pair of tokens', 'The app saves them before it does anything else.'],
        ['app', 'server', 'GET /lists and GET /me, again', 'This time with the new token.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct Tokens: Codable, Sendable {
  let access: String
  let refresh: String
}

actor Session {
  private var tokens: Tokens
  private var refreshing: Task<Tokens, any Error>?
  private let renew: @Sendable (String) async throws -> Tokens

  init(
    tokens: Tokens,
    renew: @escaping @Sendable (String) async throws -> Tokens
  ) {
    self.tokens = tokens
    self.renew = renew
  }

  var accessToken: String { tokens.access }

  // Called after a 401. "old" is the token that was refused.
  func newToken(insteadOf old: String) async throws -> String {
    // Somebody was faster, or a refresh is already running
    if tokens.access != old { return tokens.access }
    if let refreshing { return try await refreshing.value.access }

    let task = Task { [renew, tokens] in try await renew(tokens.refresh) }
    refreshing = task
    defer { refreshing = nil }

    tokens = try await task.value
    return tokens.access
  }
}`,
        notes: [
          ['actor Session', 'Only one piece of code at a time can touch the data of an actor.'],
          ['if tokens.access != old', 'A late 401 can arrive after the refresh is finished. Then the new token is already here.'],
          ['if let refreshing', 'A refresh is running, so wait for its result instead of starting another one.'],
          ['defer { refreshing = nil }', 'Clears the way for the next refresh, also after an error.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `app.post('/auth/refresh', async (req, res) => {
  // The table contains only hashes
  const hash = sha256(req.body.refreshToken);

  // Checks and marks the token in one step, so it can never be used twice
  const { rows } = await pool.query(
    \`UPDATE refresh_tokens SET used_at = now()
     WHERE hash = $1 AND used_at IS NULL AND expires_at > now()
     RETURNING user_id, session_id\`,
    [hash]
  );

  if (rows.length === 0) {
    // Unknown, expired or already used: end the whole session
    await pool.query(
      \`DELETE FROM refresh_tokens WHERE session_id =
         (SELECT session_id FROM refresh_tokens WHERE hash = $1)\`,
      [hash]
    );
    return res.status(401).json({ title: 'Please sign in', status: 401 });
  }

  res.json(await createTokens(rows[0]));
});`,
        notes: [
          ['sha256(req.body.refreshToken)', 'If somebody copies the table, the hashes are of no use to them.'],
          ['AND used_at IS NULL', 'The check and the change happen in one statement. Two requests cannot both win.'],
          ['DELETE FROM refresh_tokens', 'Ends the session for the app and for a possible thief.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@Service
class RefreshService {

  record SavedToken(String userId, UUID sessionId) {}

  private final JdbcClient db;
  private final TokenFactory factory;

  RefreshService(JdbcClient db, TokenFactory factory) {
    this.db = db;
    this.factory = factory;
  }

  Optional<Tokens> refresh(String refreshToken) {
    String hash = Hashes.sha256(refreshToken);

    Optional<SavedToken> saved = db.sql("""
            UPDATE refresh_tokens SET used_at = now()
            WHERE hash = :hash AND used_at IS NULL AND expires_at > now()
            RETURNING user_id, session_id
            """)
        .param("hash", hash)
        .query(SavedToken.class)
        .optional();

    if (saved.isEmpty()) {
      db.sql("""
              DELETE FROM refresh_tokens WHERE session_id =
                (SELECT session_id FROM refresh_tokens WHERE hash = :hash)
              """)
          .param("hash", hash)
          .update();
    }
    return saved.map(factory::createFor);
  }
}`,
        notes: [
          ['JdbcClient db', 'Runs SQL directly. It is a good choice when one precise statement matters.'],
          ['.query(SavedToken.class)', 'Turns `user_id` and `session_id` into a record.'],
          ['return saved.map(factory::createFor)', 'Empty means that the controller answers with 401.'],
        ],
      },
    ],
    insight: 'If you use a sign-in service, the two server parts are its job, and you only write the Swift part. It still helps to know what happens there.',
    keyPoints: ['After a 401: refresh once, repeat once, then stop.', 'All requests share a single refresh.', 'A refresh token that is used twice ends the session.'],
    mistake: 'Treating every error during the refresh as "signed out". In a tunnel, the refresh fails because there is no connection. Show the sign-in only when the service has really refused the token.',
    challenge: 'Set the lifetime of the access token to 30 seconds on your test server. Use your app for ten minutes. Are you ever signed out?',
    exercise: js('Write `newToken(old)`. If the session already has a newer token than `old`, return it. If a refresh is running, wait for its result. Otherwise call `renew(refreshToken)`, save the new pair and return the new access token.', `// Turns a refresh token into a new pair. Each refresh token works only once.
function signInService() {
  let calls = 0;
  const used = new Set();
  const renew = async (refreshToken) => {
    calls += 1;
    if (used.has(refreshToken)) throw new Error('Used twice: signed out');
    used.add(refreshToken);
    await new Promise((done) => setTimeout(done, 5));
    return { access: \`access-\${calls + 1}\`, refresh: \`refresh-\${calls + 1}\` };
  };
  return { renew, calls: () => calls };
}

function createSession(tokens, renew) {
  let refreshing = null;

  return {
    async newToken(old) {
      // your code here
    },
  };
}`, [
      ["(async () => { const s = signInService(); const session = createSession({ access: 'access-1', refresh: 'refresh-1' }, s.renew); const all = await Promise.all([1, 2, 3].map(() => session.newToken('access-1'))); return [...all, s.calls()]; })()", ['access-2', 'access-2', 'access-2', 1], 'Three requests at once cause only one refresh'],
      ["(async () => { const s = signInService(); const session = createSession({ access: 'access-1', refresh: 'refresh-1' }, s.renew); await session.newToken('access-1'); return [await session.newToken('access-1'), s.calls()]; })()", ['access-2', 1], 'A late request gets the new token without another refresh'],
      ["(async () => { const s = signInService(); const session = createSession({ access: 'access-1', refresh: 'refresh-1' }, s.renew); await session.newToken('access-1'); return [await session.newToken('access-2'), s.calls()]; })()", ['access-3', 2], 'When the second token expires, there is a second refresh'],
    ], `// Turns a refresh token into a new pair. Each refresh token works only once.
function signInService() {
  let calls = 0;
  const used = new Set();
  const renew = async (refreshToken) => {
    calls += 1;
    if (used.has(refreshToken)) throw new Error('Used twice: signed out');
    used.add(refreshToken);
    await new Promise((done) => setTimeout(done, 5));
    return { access: \`access-\${calls + 1}\`, refresh: \`refresh-\${calls + 1}\` };
  };
  return { renew, calls: () => calls };
}

function createSession(tokens, renew) {
  let refreshing = null;

  return {
    async newToken(old) {
      if (tokens.access !== old) return tokens.access;
      if (refreshing) return (await refreshing).access;

      refreshing = renew(tokens.refresh);
      try {
        tokens = await refreshing;
        return tokens.access;
      } finally {
        refreshing = null;
      }
    },
  };
}`, 'Keep the promise itself in `refreshing`, and not its result. Everybody can await the same promise.'),
    questions: [
      q('Three requests get a 401 at the same moment. How many refreshes should the app start?', ['One, and all three wait for it', 'Three, one for each request', 'None, because the person has to sign in again'], 'With rotation, the second refresh would use an old token, and the service would end the session.'),
      q('Why does an access token expire after a few minutes?', ['A stolen token is then soon worthless', 'The server would run out of memory', 'The signature becomes weaker with time'], 'The refresh token, which lives longer, travels only to the sign-in service, and not with every request.'),
      q('The refresh fails because the train is in a tunnel. What should the app do?', ['Keep the session, and try again later', 'Show the sign-in page', 'Delete the tokens to be safe'], 'Nobody has refused the token. The person is still signed in, only without a connection.'),
    ],
  },
  {
    id: 'mb-8', trackId: 'mobile', tier: 'Intermediate', minutes: 12,
    title: 'When the connection is bad',
    summary: 'Repeat requests without doing anything twice.',
    read: [
      'In a lift, on a train or in the basement of a supermarket, a phone often has a bad connection. A request can get lost on its way to the server. Or the server does its work, and only the answer gets lost. For the app, both look the same: nothing comes back.',
      { h: 'The danger: doing it twice', p: 'Mia taps "Add", and no answer arrives, so the app tries again. If the first request did reach the server, there are now two milks on the list. With milk, that is funny. With a payment, it is not.' },
      { h: 'The app chooses the id', p: 'The app creates the id of the new item itself, as a UUID, and sends it along. A UUID is so long that two phones will never choose the same one. If the same id arrives a second time, the server adds nothing, and returns the item that is already there. Now the app can repeat the request as often as it likes.' },
      { h: 'A key for everything else', p: 'For an order or a payment, the app sends a unique key in the header `Idempotency-Key`. The server saves the key together with its answer, and gives the same answer when the key comes again. Many payment services work like this. The name is a common habit, and a standard for it is still being written.' },
      { h: 'Repeat in the right way', p: 'Try again after a timeout and after 502, 503 and 504, but at most two or three times. Wait longer each time, and add a little chance, so that not all phones come back at the same second. After 429, wait as long as the header `Retry-After` says. Do not repeat other errors from 400 to 499. They would only fail again.' },
      { h: 'Do not ask "am I online?"', p: 'The answer can be wrong a second later. Simply send the request. If you set `waitsForConnectivity` on the session, iOS waits for a connection and then sends the request by itself.' },
    ],
    flow: {
      title: 'The answer gets lost',
      steps: [
        ['app', 'server', 'POST an item with the id 0b6f', 'Mia adds milk. The app has chosen the id.'],
        ['server', 'db', 'INSERT', 'The milk is saved.'],
        ['server', 'app', '201, but it never arrives', 'The train enters a tunnel.'],
        ['app', 'server', 'The same request, with the id 0b6f', 'After a short pause, the app tries again.'],
        ['server', 'db', 'INSERT ... ON CONFLICT DO NOTHING', 'The id is already there, so nothing is added.'],
        ['server', 'app', '200, and the same item', 'There is only one milk on the list.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct NewItem: Encodable {
  let id: UUID
  let name: String
}

// Can the same request work a moment later?
func mayPass(_ error: any Error) -> Bool {
  switch error {
  case APIError.status(let code):
    [429, 502, 503, 504].contains(code)
  case let error as URLError:
    [.timedOut, .networkConnectionLost, .notConnectedToInternet]
      .contains(error.code)
  default:
    false
  }
}

// Only for work that is safe to repeat
func withRetry<Answer>(
  tries: Int = 3, _ work: () async throws -> Answer
) async throws -> Answer {
  for attempt in 1..<tries {
    do {
      return try await work()
    } catch where mayPass(error) {
      let longest = pow(2, Double(attempt)) // 2 seconds, then 4
      try await Task.sleep(for: .seconds(.random(in: longest / 2...longest)))
    }
  }
  return try await work() // the last attempt: its error reaches the screen
}

func add(
  _ name: String, to listId: Int, api: APIClient
) async throws -> Item {
  let item = NewItem(id: UUID(), name: name)
  return try await withRetry {
    try await api.send("lists/\\(listId)/items", method: "POST", body: item)
  }
}`,
        notes: [
          ['NewItem(id: UUID(), name: name)', 'The id is created once, outside of the repeated part. Each attempt sends the same one.'],
          ['catch where mayPass(error)', 'All other errors leave the function at once.'],
          ['.random(in: longest / 2...longest)', 'A little chance, so that thousands of phones do not come back together.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `app.post('/lists/:listId/items', async (req, res) => {
  const { id, name } = NewItem.parse(req.body);
  const { listId } = req.params;

  const added = await pool.query(
    \`INSERT INTO items (id, list_id, name) VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING
     RETURNING id, name, done\`,
    [id, listId, name]
  );
  if (added.rows.length > 0) return res.status(201).json(added.rows[0]);

  // The id is already there, so this request has come before
  const { rows } = await pool.query(
    'SELECT id, name, done FROM items WHERE id = $1 AND list_id = $2',
    [id, listId]
  );
  if (rows.length === 0) {
    return res.status(409).json({ title: 'Id is taken', status: 409 });
  }
  res.json(rows[0]);
});`,
        notes: [
          ['ON CONFLICT (id) DO NOTHING', 'If a row with this id exists, nothing happens, and no error appears.'],
          ['res.status(201)', 'The first time: created.'],
          ['AND list_id = $2', 'Nobody can read an item of a strange list by guessing its id.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@PostMapping("/lists/{listId}/items")
ResponseEntity<ItemDto> add(
    @PathVariable long listId, @Valid @RequestBody NewItem input) {
  int added = db.sql("""
          INSERT INTO items (id, list_id, name) VALUES (:id, :listId, :name)
          ON CONFLICT (id) DO NOTHING
          """)
      .param("id", input.id())
      .param("listId", listId)
      .param("name", input.name())
      .update();

  ItemDto item = db.sql("""
          SELECT id, name, done FROM items
          WHERE id = :id AND list_id = :listId
          """)
      .param("id", input.id())
      .param("listId", listId)
      .query(ItemDto.class)
      .optional()
      .orElseThrow(() ->
          new ResponseStatusException(HttpStatus.CONFLICT, "Id is taken"));

  var status = added == 1 ? HttpStatus.CREATED : HttpStatus.OK;
  return ResponseEntity.status(status).body(item);
}`,
        notes: [
          ['int added = db.sql(', '1 means that the item is new, and 0 that it was already there.'],
          ['added == 1 ? HttpStatus.CREATED : HttpStatus.OK', 'The same two answers as in Node.js. The app does not notice which server it is.'],
        ],
      },
    ],
    keyPoints: ['No answer does not mean that nothing has happened.', 'With an id from the app, a request can be repeated safely.', 'Repeat a few times, with growing pauses, and only what can pass.'],
    mistake: 'Creating the id inside the loop. Then every attempt has a new id, and the server cannot see that they belong together.',
    challenge: 'Xcode can simulate a bad connection: look for "Network Link Conditioner" in the Additional Tools. Add five items with 100 percent loss for a few seconds. How many items are on the server afterwards?',
    exercise: js('Write `withRetry(send, tries)`. It calls `send()`, which returns a promise with `{ status }`. After 429, 502, 503 or 504 it tries again, until it has made `tries` attempts. It returns the last answer, also when that is an error. All other answers are returned at once.', `// Gives one answer after the other, and counts. Leave it as it is.
function server(...statuses) {
  const send = async () => {
    send.calls += 1;
    return { status: statuses.shift() };
  };
  send.calls = 0;
  return send;
}

async function withRetry(send, tries) {
  // your code here
}`, [
      ["(async () => { const send = server(503, 504, 201); const answer = await withRetry(send, 3); return [answer.status, send.calls]; })()", [201, 3], 'Works at the third attempt'],
      ["(async () => { const send = server(503, 503, 503, 200); const answer = await withRetry(send, 3); return [answer.status, send.calls]; })()", [503, 3], 'Gives up after three attempts'],
      ["(async () => { const send = server(400, 200); const answer = await withRetry(send, 3); return [answer.status, send.calls]; })()", [400, 1], 'Does not repeat a wrong request'],
    ], `// Gives one answer after the other, and counts. Leave it as it is.
function server(...statuses) {
  const send = async () => {
    send.calls += 1;
    return { status: statuses.shift() };
  };
  send.calls = 0;
  return send;
}

async function withRetry(send, tries) {
  let answer;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    answer = await send();
    if (![429, 502, 503, 504].includes(answer.status)) return answer;
    // In a real app, wait here, and longer each time
  }
  return answer;
}`, 'Remember the last answer outside of the loop, and leave the loop early when repeating makes no sense.'),
    questions: [
      q('The app sends a new item and gets no answer. What does it know?', ['Not whether the item was saved', 'That the item was not saved', 'That the server is down'], 'Perhaps the request got lost, and perhaps only the answer. That is why it must be safe to repeat.'),
      q('Why does the app create the UUID, and not the database?', ['Each attempt then carries the same id', 'A UUID from an app is shorter', 'PostgreSQL cannot create UUIDs'], 'The server recognises the second attempt by the id, and does not add the item again.'),
      q('After which answer does a second attempt make sense?', ['503', '404', '400'], '503 means that the server has a problem that can pass. The other two will be the same the next time.'),
    ],
  },
  {
    id: 'mb-9', trackId: 'mobile', tier: 'Intermediate', minutes: 10,
    title: 'Errors that help people',
    summary: 'Send errors in one format, and turn them into words that tell people what to do.',
    read: [
      '"Error 500." "The operation could not be completed." Nobody knows what to do with such a message. A good one says what has happened, what is safe, and what to do next. For that, the app and the server have to work together.',
      { h: 'One format from both servers', p: 'Use problem details, the standard format from RFC 9457. It has a `title`, a `status` and a `detail`. Add a field of your own called `code`, with a fixed word such as `list_full`. The app decides by this word, and never by the text.' },
      { h: 'The words come from the app', p: 'The server does not know the language of the phone, the size of the screen or what the person was just doing. So the server says `list_full`, and the app says: "This list is full. Remove something first, or start a second list."' },
      { h: 'Four kinds are enough', p: 'No connection: keep everything, and offer to try again. Not signed in: get a new token, or show the sign-in. Wrong input: mark the field, and never delete what somebody has typed. A problem on the server: say sorry, and say that it is not their fault. Most apps need nothing more than these four.' },
      { h: 'A number for support', p: 'Give each request an id, write it into every line of the log, and send it back in the header `X-Request-ID`. When something goes wrong, the app shows this id in small letters. When somebody writes to you, you find the right lines within seconds.' },
    ],
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `// What both servers send when something goes wrong
struct Problem: Decodable, Error {
  var status: Int
  var code: String?
  var fields: [String]?
  var requestId: String?
}

// Your API client throws this when the status is not between 200 and 299
func problem(in response: HTTPURLResponse, body: Data) -> Problem {
  var problem = (try? JSONDecoder().decode(Problem.self, from: body))
    ?? Problem(status: response.statusCode)
  problem.requestId = response.value(forHTTPHeaderField: "X-Request-ID")
  return problem
}

// What the app does about it
enum Trouble: Equatable {
  case offline
  case signedOut
  case input(fields: [String])
  case listFull
  case server(reference: String?)

  init(_ error: any Error) {
    guard let problem = error as? Problem else {
      self = error is URLError ? .offline : .server(reference: nil)
      return
    }
    switch (problem.status, problem.code) {
    case (401, _): self = .signedOut
    case (_, "list_full"): self = .listFull
    case (400, _): self = .input(fields: problem.fields ?? [])
    default: self = .server(reference: problem.requestId)
    }
  }

  var message: LocalizedStringResource {
    switch self {
    case .offline: "No connection. Your list is safe, and we will try again."
    case .signedOut: "Please sign in again."
    case .input: "Please check the marked fields."
    case .listFull: "This list is full. Please remove something first."
    case .server: "We have a problem. Please try again in a few minutes."
    }
  }
}`,
        notes: [
          ['?? Problem(status: response.statusCode)', 'Some errors come without a body, for example from Spring Boot when the token is missing, or from a proxy in between.'],
          ['error is URLError ? .offline', 'There was no answer at all.'],
          ['case (_, "list_full")', 'Decides by the fixed word, and not by the text.'],
          ['LocalizedStringResource', 'A text that can be translated into every language of your app.'],
          ['default: self = .server', 'An unknown problem from a newer server still leads to a sensible message.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `export class Problem extends Error {
  constructor(status, code, title, extra = {}) {
    super(title);
    this.status = status;
    this.body = { title, status, code, ...extra };
  }
}

export function handleErrors(error, req, res, next) {
  let problem = error;
  if (error instanceof z.ZodError) {
    const fields = Object.keys(z.flattenError(error).fieldErrors);
    problem = new Problem(400, 'invalid_input', 'Wrong input', { fields });
  } else if (!(error instanceof Problem)) {
    console.error(req.id, error);
    problem = new Problem(500, 'internal', 'Something went wrong');
  }

  res.status(problem.status)
    .type('application/problem+json')
    .json(problem.body);
}

// In a service: throw new Problem(409, 'list_full', 'This list is full');`,
        notes: [
          ["{ title, status, code, ...extra }", 'The same fields as in Spring Boot.'],
          ['console.error(req.id, error)', 'The details stay on the server, together with the id of the request.'],
          ["'application/problem+json'", 'The official name of this format.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
class ProblemHandler {

  @ExceptionHandler
  ProblemDetail listIsFull(ListIsFull error) {
    var problem = ProblemDetail.forStatus(HttpStatus.CONFLICT);
    problem.setTitle("This list is full");
    return withCode(problem, "list_full");
  }

  @ExceptionHandler
  ProblemDetail wrongInput(MethodArgumentNotValidException error) {
    var problem = error.getBody(); // already has the status 400
    problem.setProperty("fields", error.getFieldErrors().stream()
        .map(FieldError::getField).distinct().toList());
    return withCode(problem, "invalid_input");
  }

  private ProblemDetail withCode(ProblemDetail problem, String code) {
    problem.setProperty("code", code);
    return problem;
  }
}

// For all other errors, in application.yaml:
//   spring.mvc.problemdetails.enabled: true`,
        notes: [
          ['@ExceptionHandler', 'Spring takes the kind of error from the type of the parameter.'],
          ['problem.setProperty("code", code)', 'Your own fields stand next to `title` and `status` in the JSON.'],
          ['@Order(Ordered.HIGHEST_PRECEDENCE)', 'Asked first, before the error handler that Spring brings along.'],
        ],
      },
    ],
    keyPoints: ['The server sends a fixed word, and the app finds the sentence.', 'Never delete what somebody has typed.', 'Show a reference that leads to the right lines in your log.'],
    mistake: 'Showing the text from the server directly. It is in one language, it may contain technical details, and nobody can correct it without a new release of the server.',
    challenge: 'Switch off your server, and use your app for five minutes. Write down every message that you see. Would somebody who has never programmed know what to do?',
    exercise: js('Decide what the app does. Write `reactionTo(result)`. For `{ offline: true }` return "retry", for the status 401 "sign-in", for the code "update_required" "update-app", for any other status from 400 to 499 "mark-fields", and for everything else "say-sorry".', `function reactionTo({ offline = false, status = 0, code = '' }) {
  // your code here
}`, [
      ['reactionTo({ offline: true })', 'retry'],
      ['reactionTo({ status: 401 })', 'sign-in'],
      ["reactionTo({ status: 400, code: 'update_required' })", 'update-app'],
      ["reactionTo({ status: 400, code: 'invalid_input' })", 'mark-fields'],
      ['reactionTo({ status: 503 })', 'say-sorry'],
    ], `function reactionTo({ offline = false, status = 0, code = '' }) {
  if (offline) return 'retry';
  if (status === 401) return 'sign-in';
  if (code === 'update_required') return 'update-app';
  if (status >= 400 && status < 500) return 'mark-fields';
  return 'say-sorry';
}`, 'Go from the special cases to the general ones, and return early.'),
    questions: [
      q('How should the app find out that a list is full?', ['From a fixed code such as list_full', 'By searching for "full" in the text', 'From the length of the message'], 'A text gets corrected or translated one day. The code stays the same.'),
      q('Somebody typed a long note, and saving it fails. What matters most?', ['The note stays on the screen', 'The message explains the status code', 'The app closes the form'], 'Losing what you have written is worse than any error message.'),
      q('Why does the app show a reference such as "7f3c"?', ['You find the right lines in the log with it', 'People can look up the answer on the internet', 'Apple requires it for every app'], 'Without it, you search through thousands of lines for "it did not work this morning".'),
    ],
  },
];
