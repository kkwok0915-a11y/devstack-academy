import { q, js, decide } from './helpers.js';

// Mobile + backend, level 4: both servers side by side, and releases without surprises.
export const TOGETHER_LESSONS = [
  {
    id: 'mb-15', trackId: 'mobile', tier: 'Pro', minutes: 10, lang: 'text',
    title: 'Node.js, Spring Boot or both?',
    summary: 'Choose a server for the people and the job, and know when a second one is worth it.',
    read: [
      'Both can run the server for your app, and both do it well. Many large companies use both. So the question is less "which one is better?" and more "which one fits these people and this job?"',
      { h: 'What speaks for Node.js', p: 'The server and the website use the same language, so one person can work on both. It starts in a moment, needs little memory, and is strong at many small requests that mostly wait, such as collecting data for one screen. You choose every package yourself. That gives you freedom, and it is also work.' },
      { h: 'What speaks for Spring Boot', p: 'Java checks the types before the program runs. Transactions, security, database access and monitoring come from one family, and fit together. That helps when the rules are complicated, when many people work on the code for years, and when a lot has to be calculated. It needs more memory, and there is more to learn at the start.' },
      { h: 'What should not decide', p: 'Speed is rarely the reason. In most apps, the database takes the most time, whichever language asks it. Fashion is not a good reason either. What everybody talks about this year may be forgotten in five.' },
      { h: 'Start with one', p: 'Two servers mean two releases, two sets of updates and one more call over the network that can fail. Begin with the one that your team knows. Add the second one when you can say in a single sentence which problem it solves.' },
    ],
    code: `# 3. A small Node.js server between the app and Spring Boot

Date: 22 December 2026
Status: accepted

## Situation

Orders and prices have run in Spring Boot for six years. The first screen of the new app
needs data from four addresses. On a slow connection, this takes five seconds.

## Decision

We add a small Node.js server for the app. It collects the data and sends one answer for
each screen. All rules and all data stay in Spring Boot.

## Options

- Only Spring Boot: less to run, but our two app developers do not know Java.
- Everything in Node.js: a year of work, and customers would notice no difference.

## Consequences

+ The first screen needs one request instead of four.
+ The app developers can change its answers themselves.
- One more service to release, to update and to watch.
- If it is down, the app does not work. So it always runs on two machines.`,
    notes: [
      ['On a slow connection, this takes five seconds.', 'The reason is a problem that somebody has measured.'],
      ['All rules and all data stay in Spring Boot.', 'Says clearly who is responsible for what.'],
      ['- One more service to release, to update and to watch.', 'An honest decision also names the price.'],
    ],
    keyPoints: ['Choose for the team and the job, and not for the fashion.', 'One server is easier than two.', 'Write down why you have added a second one.'],
    mistake: 'Rewriting a working server in another language because it is slow. First measure where the time goes. A missing index in the database stays missing in every language.',
    challenge: 'Write such a decision for your own project, with at least two options and one real disadvantage of the option that you have chosen.',
    exercise: decide('Four teams ask you for advice.', [
      ['Two people who know JavaScript want to publish the first version of an app in three months.',
        ['One Node.js server.', 'They can start today, and share code with their website. The first version will teach them more than any plan.'],
        ['One Spring Boot server, because it will have to grow.', 'They would spend the three months learning Java. Nobody knows yet whether the app will grow.'],
        ['Both, so that each can do what it does best.', 'Two servers for two people means that they mainly look after servers.']],
      ['An insurance company has 40 Java developers and hundreds of rules in Spring Boot. Now it wants an app.',
        ['The rules stay in Spring Boot, and the app uses them through an API.', 'The rules have been tested for years. The app needs only a good way to reach them.'],
        ['Rewrite the rules in Node.js, because it suits mobile apps better.', 'That takes years, and every rule can go wrong again. The phone does not care about the language.'],
        ['Copy the rules into the app, so that it works offline.', 'Then there are two versions of every rule, and old apps calculate with old ones.']],
      ['A Node.js server scales photos down. While it does that, nobody else gets an answer.',
        ['Move the photos to a worker or a queue.', 'The calculation blocks the event loop. In a worker, it blocks nobody, and the rest stays as it is.'],
        ['Move the whole server to Spring Boot.', 'It would help, but it is a very large answer to a small problem.'],
        ['Buy a server with four times the memory.', 'The memory is not the problem. One calculation still blocks all others.']],
      ['Three people look after one Spring Boot application. Somebody says: "Modern teams split this into 15 services."',
        ['Keep one application, with clear modules inside.', 'Three people can look after that well. If one module needs a service of its own later, it is easy to take out.'],
        ['Split it now, before it becomes too large.', 'Fifteen releases and fifteen logs for three people. Most of their time would go into the connections between the services.'],
        ['Write half of the services in Node.js, for variety.', 'Now everybody needs to know two worlds to repair one bug.']],
    ]),
    questions: [
      q('When does a second server make sense?', ['When you can name a problem that it solves', 'As soon as the first one is finished', 'When the app is in the App Store'], 'Every additional service costs time each week. It needs a reason that is worth this price.'),
      q('Your API is slow. What do you do before you think about another language?', ['Measure where the time goes', 'Look for a faster framework', 'Ask people to be patient'], 'Very often it is a query without an index, or five requests one after the other that could run together.'),
      q('What is a strength of Spring Boot for a large project with many rules?', ['Types, transactions and security from one family', 'It needs less memory than Node.js', 'It works without a database'], 'It needs more memory, and a database like everybody else. But its parts fit together and have done so for years.'),
    ],
  },
  {
    id: 'mb-16', trackId: 'mobile', tier: 'Pro', minutes: 13,
    title: 'Both servers behind one app',
    summary: 'Let Node.js collect what a screen needs, and let Spring Boot look after rules and data.',
    read: [
      'A website and an app use the same Spring Boot API, but they need different things. The website has room for a large table. The app needs one small answer, because its connection may be slow. A Node.js server between the app and Spring Boot can prepare exactly that. This pattern is called "backend for frontend", or BFF for short.',
      { h: 'One screen, one request', p: 'The first screen shows your lists and the offers of the week. Without a BFF, the app sends several requests over the mobile network, and each one takes its time. With a BFF, it sends one. Node.js then asks Spring Boot several times, at the same moment, over a fast cable in the same building.' },
      { h: 'Who does what', p: 'Node.js collects, shortens and combines. Spring Boot knows the rules and owns the data. If you are about to write a rule in Node.js, such as "at most 500 items", stop. Sooner or later, the website and the app would behave differently.' },
      { h: 'Pass on who is asking', p: 'Node.js passes the token of the person on, and Spring Boot checks it again. "This request comes from inside" is not a reason for trust. If somebody breaks into one server, they should not own all the others.' },
      { h: 'Share the time', p: 'Nobody looks at an empty screen for long. If the app waits for five seconds, Node.js may give Spring Boot two, and Spring Boot gives the database one. The limits become shorter on the way in. Then the outer one still has time to send a good answer.' },
      { h: 'Half an answer is better than none', p: 'If the offers do not arrive in time, send the lists without them. Write into the contract which parts can be missing. Only if the lists themselves are missing does the whole request fail.' },
    ],
    flow: {
      title: 'One request from the app becomes two inside',
      steps: [
        ['app', 'node', 'GET /home', 'One request for the whole screen, with the token of the person.'],
        ['node', 'spring', 'GET /lists', 'With the same token.'],
        ['node', 'spring', 'GET /offers', 'At the same time as the first one.'],
        ['spring', 'db', 'SELECT', 'Spring Boot checks the token and the rules, and reads the data.'],
        ['spring', 'node', '200, the lists'],
        ['node', 'node', 'The offers are late', 'After two seconds, Node.js stops waiting for them.'],
        ['node', 'app', '200, the lists without offers', 'The screen appears, with everything that matters.'],
      ],
    },
    files: [
      {
        name: 'Node.js', lang: 'js',
        code: `// Asks Spring Boot, with the token of the person and a time limit
async function ask(path, req) {
  const response = await fetch(process.env.SPRING_URL + path, {
    headers: {
      Authorization: req.get('Authorization'),
      'X-Request-ID': req.id,
    },
    signal: AbortSignal.timeout(2000),
  }).catch(() => null);

  if (!response) throw new Problem(504, 'no_answer', \`No answer: \${path}\`);
  if (!response.ok) {
    throw new Problem(response.status, 'refused', \`Refused: \${path}\`);
  }
  return response.json();
}

app.get('/home', async (req, res) => {
  const [lists, offers] = await Promise.allSettled([
    ask('/lists', req),
    ask('/offers', req),
  ]);

  // Without the lists, there is nothing to show
  if (lists.status === 'rejected') throw lists.reason;

  const short = ({ id, name, openItems }) => ({ id, name, openItems });
  res.json({
    lists: lists.value.lists.map(short),
    offers: offers.value?.offers.slice(0, 5) ?? null,
  });
});`,
        notes: [
          ["Authorization: req.get('Authorization')", 'Spring Boot learns who is really asking, and checks it again.'],
          ['AbortSignal.timeout(2000)', 'Two seconds, and then Node.js stops waiting.'],
          ['Promise.allSettled([', 'Both at the same time. One failure does not stop the other.'],
          ['if (lists.status ===', 'A 401 from Spring Boot also ends up here. The app gets it, and refreshes its token.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `@RestController
class ListsController {

  record ListSummary(
      long id, String name, int openItems,
      String ownerId, Instant createdAt) {}
  record ListsResponse(List<ListSummary> lists) {}

  private final ListService service;

  ListsController(ListService service) {
    this.service = service;
  }

  // Used by the website directly, and by the app through Node.js
  @GetMapping("/lists")
  ListsResponse lists(@AuthenticationPrincipal Jwt user) {
    return new ListsResponse(service.listsOf(user.getSubject()));
  }
}`,
        notes: [
          ['@AuthenticationPrincipal Jwt user', 'The person with the phone, and not "the Node.js server".'],
          ['String ownerId, Instant createdAt', 'The website needs these fields. Node.js leaves them out for the app.'],
          ['service.listsOf(user.getSubject())', 'The rule "only your own lists" lives here, once, for everybody.'],
        ],
      },
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct HomeScreen: Decodable {
  struct ListSummary: Decodable, Identifiable {
    let id: Int
    let name: String
    let openItems: Int
  }

  struct Offer: Decodable, Identifiable {
    let id: Int
    let title: String
  }

  let lists: [ListSummary]
  let offers: [Offer]? // can be missing when the server is busy
}

struct HomeView: View {
  let home: HomeScreen

  var body: some View {
    List {
      Section("Your lists") {
        ForEach(home.lists) { list in
          LabeledContent(list.name, value: "\\(list.openItems) open")
        }
      }
      if let offers = home.offers, !offers.isEmpty {
        Section("Offers of the week") {
          ForEach(offers) { offer in Text(offer.title) }
        }
      }
    }
  }
}`,
        notes: [
          ['let offers: [Offer]?', 'The contract says that this part can be missing, so it is optional.'],
          ['if let offers = home.offers', 'Without offers, the whole section disappears. Nobody sees an error.'],
        ],
      },
    ],
    keyPoints: ['Node.js shapes the answer, and Spring Boot decides.', 'Pass on the token of the person, and check it again inside.', 'Send what you have, instead of failing for one missing part.'],
    mistake: 'Letting Node.js write into the database of Spring Boot, "because it is faster". Now two programs believe that the data belongs to them, and the rules hold in only one of them.',
    challenge: 'Build `/home` for your own project. Then let one of the inner requests wait for ten seconds. How long does the app wait, and what does it show?',
    exercise: js('Write `home(loadLists, loadOffers)`. Start both functions at the same time. If the lists fail, let the error through. If the offers fail, return `offers: null`. Return at most two offers.', `async function home(loadLists, loadOffers) {
  // your code here
}`, [
      ["await home(async () => ['Food'], async () => ['A', 'B', 'C'])", { lists: ['Food'], offers: ['A', 'B'] }, 'Both parts arrive'],
      ["await home(async () => ['Food'], async () => { throw new Error('late'); })", { lists: ['Food'], offers: null }, 'The offers are missing'],
      ["await home(async () => { throw new Error('down'); }, async () => ['A']).catch((error) => error.message)", 'down', 'Without the lists, the request fails'],
      ["(async () => { const order = []; const slow = (name) => async () => { order.push(name + ' starts'); await new Promise((done) => setTimeout(done, 5)); order.push(name + ' ends'); return []; }; await home(slow('lists'), slow('offers')); return order.slice(0, 2); })()", ['lists starts', 'offers starts'], 'Both start before one of them ends'],
    ], `async function home(loadLists, loadOffers) {
  const [lists, offers] = await Promise.allSettled([loadLists(), loadOffers()]);
  if (lists.status === 'rejected') throw lists.reason;
  return {
    lists: lists.value,
    offers: offers.status === 'fulfilled' ? offers.value.slice(0, 2) : null,
  };
}`, 'Promise.allSettled tells you for each part whether it has worked, and never throws.'),
    questions: [
      q('Where does the rule "a list has at most 500 items" belong?', ['In Spring Boot, for the website and the app', 'In Node.js, because the app uses it first', 'In both, to be on the safe side'], 'Two copies of a rule become two different rules sooner or later.'),
      q('Why does Node.js pass the token on, although it has already checked it?', ['So that Spring Boot can decide for this person', 'Because a token gets stronger with every check', 'So that the app gets a new token'], 'Otherwise Spring Boot would have to believe everything that Node.js says, and so would anybody who breaks into it.'),
      q('The app waits for five seconds at most. Which limit makes sense between Node.js and Spring Boot?', ['Two seconds', 'Ten seconds', 'No limit, because both are in the same building'], 'Node.js needs time left to send an answer without the missing part. With ten seconds, the app has long given up.'),
    ],
  },
  {
    id: 'mb-17', trackId: 'mobile', tier: 'Pro', minutes: 11,
    title: 'Old app versions never go away',
    summary: 'Change the API without breaking the phones that nobody updates.',
    read: [
      'You can release a new server in five minutes, and everybody has it at once. With an app, it is different. Apple checks it first. Then some people update today, some in three months and some never. A year from now, ten versions of your app will talk to your server on the same day.',
      { h: 'Add, and do not take away', p: 'New addresses and new fields do no harm, because an old app ignores what it does not know. But if you remove a field, change its type or give it another meaning, old versions break. If you need something else, add a new field next to the old one.' },
      { h: 'First the server, then the app', p: 'Release the server with the new field, and see that it works. Then release the app that uses it. When you want to remove something, turn it around: first the app stops using the field. Much later, when the logs show that nobody asks for it any more, the server can drop it.' },
      { h: 'When it has to break', p: 'Sometimes the new form does not fit next to the old one. Then offer both, and let the app say in a header which version of the API it speaks. Spring Boot has this built in. In Node.js, you write a few lines. The old form stays until nobody uses it.' },
      { h: 'The emergency exit', p: 'One day you may have to lock out an old version, for example because of a security problem. That works only if the app has learned it from the beginning. At the start, it asks the server for the oldest version that is still allowed. If it is older, it shows a friendly screen with a link to the App Store. Build this into version 1.' },
      { h: 'Switches on the server', p: 'Ship a new feature switched off, and let the server say what is on. If something goes wrong, you switch it off in seconds, without a new version of the app.' },
    ],
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `struct AppInfo: Decodable {
  let minimumVersion: String
  let features: [String: Bool]
}

struct UpdateGate<Content: View>: View {
  let api: APIClient
  @ViewBuilder let content: Content
  @State private var info: AppInfo?

  var body: some View {
    Group {
      if let info, isOlder(than: info.minimumVersion) {
        ContentUnavailableView(
          "Please update the app",
          systemImage: "arrow.down.circle",
          description: Text("This version is too old. Your lists are safe.")
        )
      } else {
        content
      }
    }
    .task { info = try? await api.send("app-info") }
  }

  private func isOlder(than minimum: String) -> Bool {
    let key = "CFBundleShortVersionString"
    let value = Bundle.main.object(forInfoDictionaryKey: key)
    let installed = value as? String ?? "0"
    return installed.compare(minimum, options: .numeric) == .orderedAscending
  }
}`,
        notes: [
          ['info = try? await api.send("app-info")', 'Without a connection, the app simply goes on. This check must never lock anybody out by accident.'],
          ['options: .numeric', 'Compares 1.10 and 1.9 as people do: 1.10 is newer. Always write the same number of parts, because 2.3 counts as older than 2.3.0.'],
          ['let features: [String: Bool]', 'The switches. A feature that is not in the list counts as off.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `app.get('/app-info', (req, res) => {
  res.json({ minimumVersion: '2.3', features: { offers: true } });
});

const apiVersion = (req) => Number(req.get('X-API-Version') ?? 1);

app.get('/lists/:id', async (req, res) => {
  const list = await lists.find(req.params.id);

  // Version 2 sends the owner as an object, with a name and a picture
  if (apiVersion(req) >= 2) return res.json(list);

  // Version 1 knew only a name. Old apps still ask for it.
  res.json({ ...list, owner: list.owner.name });
});`,
        notes: [
          ["req.get('X-API-Version') ?? 1", 'The very first app did not send a version, so no header means version 1.'],
          ['owner: list.owner.name', 'The old form is made from the new one. There is only one source of data.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `// In application.yaml, below spring.mvc.apiversion:
//   default: "1"
//   use:
//     header: X-API-Version

@RestController
@RequestMapping("/lists/{id}")
class ListController {

  record ListV1(long id, String name, String owner) {}

  private final ListService service;

  ListController(ListService service) {
    this.service = service;
  }

  @GetMapping(version = "1")
  ListV1 showOld(@PathVariable long id) {
    ShoppingList list = service.find(id);
    return new ListV1(list.id(), list.name(), list.owner().name());
  }

  @GetMapping(version = "2+")
  ShoppingList show(@PathVariable long id) {
    return service.find(id);
  }
}`,
        notes: [
          ['@GetMapping(version = "1")', 'Spring Boot reads the header and calls the method that fits.'],
          ['version = "2+"', 'Version 2, and all later versions that the API supports, until another method takes over.'],
        ],
      },
    ],
    keyPoints: ['Old apps will talk to your new server, for years.', 'Add new things next to the old ones.', 'Build the "please update" screen into the first version.'],
    mistake: 'Renaming a field from `name` to `title` because it sounds better. For your own app, it is a small change. For 40,000 phones with the old version, the list is empty.',
    challenge: 'Write down all versions of your app that are in use, and how many people use each one. App Store Connect shows it. Which version could you give up today?',
    exercise: js('Write `isOlder(installed, minimum)`. It compares versions such as "2.10" and "2.9" part by part, as numbers. A missing part counts as 0.', `function isOlder(installed, minimum) {
  // your code here
}`, [
      ["isOlder('2.2', '2.3')", true],
      ["isOlder('2.10', '2.9')", false],
      ["isOlder('2.3', '2.3.0')", false],
      ["isOlder('1.9.9', '2')", true],
      ["isOlder('3.0', '2.9.9')", false],
    ], `function isOlder(installed, minimum) {
  const a = installed.split('.').map(Number);
  const b = minimum.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference < 0;
  }
  return false;
}`, 'As text, "2.10" comes before "2.9". So split at the dots, and compare numbers.'),
    questions: [
      q('Which change is safe for all installed versions?', ['Adding a new optional field', 'Renaming a field', 'Changing a number into a text'], 'An old app ignores a field that it does not know. The other two changes break it.'),
      q('You want to send a new field and use it in the app. In which order do you release?', ['First the server, then the app', 'First the app, then the server', 'Both at the same minute'], 'A new app without the field would have a problem. A new field without a new app has none.'),
      q('When do you need the screen that says "Please update the app"?', ['In the first version, long before you use it', 'In the version that comes after the problem', 'Only if Apple asks for it'], 'You cannot teach something to an app that is already installed.'),
    ],
  },
  {
    id: 'mb-18', trackId: 'mobile', tier: 'Pro', minutes: 11,
    title: 'Follow one tap through every system',
    summary: 'Give each request an id, and find out within a minute where the time goes.',
    read: [
      '"The app is slow", writes a customer. Is it the phone, the network, Node.js, Spring Boot or the database? Without preparation, you can only guess. With it, you search for one id, and see the way of this one tap through all systems.',
      { h: 'One id for the whole journey', p: 'The app creates an id for each request, and sends it along in a header. Every server writes it into each line of its log, and passes it on to the next one. Later you search for the id, and find the lines of all systems, in the right order.' },
      { h: 'From ids to pictures', p: 'OpenTelemetry is the open standard for this. It uses a header called `traceparent`, and it also measures how long each step took. The result is a picture with bars: 40 ms in Node.js, 900 ms in the database. For Spring Boot there is a starter, and for Node.js there are ready packages that need almost no code.' },
      { h: 'Measure where people are', p: 'Your server may answer in 80 ms while somebody on a train waits for four seconds. So measure in the app as well: from the tap until the content appears. Do not look at the average. Look at the slowest 5 percent, because that is where people give up.' },
      { h: 'Collect little, and no secrets', p: 'Never write tokens, passwords or private texts into a log. An id is enough to help somebody. And delete old logs after a few weeks.' },
    ],
    flow: {
      title: 'The same id in every system',
      steps: [
        ['app', 'node', 'GET /home, X-Request-ID: 7f3c', 'The app creates the id.'],
        ['node', 'node', 'Log: 7f3c GET /home', 'Every line in the log contains it.'],
        ['node', 'spring', 'GET /lists, X-Request-ID: 7f3c', 'Node.js passes it on.'],
        ['spring', 'spring', 'Log: 7f3c 912 ms in the database', 'Here is the reason.'],
        ['node', 'app', '200, X-Request-ID: 7f3c', 'If something is wrong, the app can show the id.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `import OSLog

let log = Logger(subsystem: "com.example.shopping", category: "network")

func timed(
  _ request: URLRequest, with session: URLSession
) async throws -> (Data, URLResponse) {
  var request = request
  let id = UUID().uuidString.lowercased()
  request.setValue(id, forHTTPHeaderField: "X-Request-ID")

  let clock = ContinuousClock()
  let start = clock.now
  defer {
    let time = clock.now - start
    let path = request.url?.path() ?? ""
    log.info("""
      \\(path, privacy: .public) took \\(time, privacy: .public), \\
      request \\(id, privacy: .public)
      """)
  }
  return try await session.data(for: request)
}`,
        notes: [
          ['UUID().uuidString.lowercased()', 'A new id for each request.'],
          ['defer {', 'Measures and logs in any case, also after an error.'],
          ['privacy: .public', 'By default, iOS hides values in the log. Show only what is harmless.'],
        ],
      },
      {
        name: 'Node.js', lang: 'js',
        code: `import { AsyncLocalStorage } from 'node:async_hooks';

const journey = new AsyncLocalStorage();

// Every line is JSON, and contains the id by itself
export function log(message, details = {}) {
  const requestId = journey.getStore();
  const line = { time: new Date(), requestId, message, ...details };
  console.log(JSON.stringify(line));
}

export function followRequest(req, res, next) {
  const sent = req.get('X-Request-ID') ?? '';
  req.id = /^[0-9a-f-]{36}$/.test(sent) ? sent : crypto.randomUUID();
  res.set('X-Request-ID', req.id);

  const start = performance.now();
  journey.run(req.id, () => {
    res.on('finish', () => {
      const ms = Math.round(performance.now() - start);
      const { method, path } = req;
      log('answered', { method, path, status: res.statusCode, ms });
    });
    next();
  });
}`,
        notes: [
          ['new AsyncLocalStorage()', 'Remembers the id for everything that belongs to this request, also after an `await`.'],
          ['/^[0-9a-f-]{36}$/', 'The id comes from outside, so check it. Otherwise somebody could write whole lines into your log.'],
          ["res.on('finish'", 'Runs when the answer has been sent.'],
        ],
      },
      {
        name: 'Spring Boot', lang: 'java',
        code: `// JSON logs, in application.yaml: logging.structured.format.console: ecs

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class RequestIdFilter extends OncePerRequestFilter {

  private static final Logger log =
      LoggerFactory.getLogger(RequestIdFilter.class);

  @Override
  protected void doFilterInternal(
      HttpServletRequest request,
      HttpServletResponse response,
      FilterChain chain)
      throws ServletException, IOException {

    String id = Optional.ofNullable(request.getHeader("X-Request-ID"))
        .filter(sent -> sent.matches("[0-9a-f-]{36}"))
        .orElseGet(() -> UUID.randomUUID().toString());

    response.setHeader("X-Request-ID", id);
    MDC.put("requestId", id);
    try {
      chain.doFilter(request, response);
    } catch (Exception error) {
      log.error("The request failed", error);
      throw error;
    } finally {
      MDC.remove("requestId");
    }
  }
}`,
        notes: [
          ['logging.structured.format.console: ecs', 'Writes every line as JSON. Everything in the MDC is part of it.'],
          ['@Order(Ordered.HIGHEST_PRECEDENCE)', 'Runs before the check of the token, so that a refused request has an id as well.'],
          ['MDC.put("requestId", id)', 'From now on, the id stands in every line of this request.'],
          ['log.error("The request failed", error)', 'Written here, because a moment later the id is gone.'],
          ['finally', 'Threads are used again. Without this line, the next request would get the old id.'],
        ],
      },
    ],
    keyPoints: ['One id travels with the request through all systems.', 'Measure on the phone too, and not only on the server.', 'Tokens and private texts never belong in a log.'],
    mistake: 'Looking only at the average. If 95 people wait for 0.2 seconds and 5 people for 10, the average is 0.7 seconds and looks fine. For five people, the app is broken.',
    challenge: 'Send one request from your app, and find its lines in the logs of both servers. How long did you need? Try to get below one minute.',
    exercise: js('Each step contains the time of the steps inside it. Write `ownTime(steps)`. The steps are ordered from the outside to the inside, for example `[{ name: "app", ms: 1000 }, { name: "node", ms: 900 }]`. Return an object with the time that each step needed itself. The innermost step keeps all of its time.', `function ownTime(steps) {
  // your code here
}`, [
      ["ownTime([{ name: 'app', ms: 1000 }, { name: 'node', ms: 900 }])", { app: 100, node: 900 }],
      ["ownTime([{ name: 'app', ms: 1300 }, { name: 'node', ms: 1000 }, { name: 'spring', ms: 950 }, { name: 'db', ms: 900 }])", { app: 300, node: 50, spring: 50, db: 900 }, 'The database needs the most time'],
      ["ownTime([{ name: 'db', ms: 12 }])", { db: 12 }],
    ], `function ownTime(steps) {
  const result = {};
  steps.forEach(({ name, ms }, i) => {
    result[name] = ms - (steps[i + 1]?.ms ?? 0);
  });
  return result;
}`, 'Subtract the time of the next step from the time of this one.'),
    questions: [
      q('Who should create the id of a request?', ['The app, because the journey starts there', 'The database, because it has all other ids', 'The last server, when it sends the answer'], 'Then the lines of the phone belong to the same journey. If there is no id, the first server creates one.'),
      q('Why does the server check the id that comes from outside?', ['Somebody could write false lines into the log', 'An id could already belong to a user', 'The database accepts only certain ids'], 'Everything that comes from outside can be an attack, also a harmless header.'),
      q('The average answer takes 0.3 seconds, but people complain. Where do you look?', ['At the slowest 5 percent of requests', 'At the average of last year', 'At the fastest requests'], 'An average hides the people who wait the longest. They are the ones who write to you.'),
    ],
  },
  {
    id: 'mb-19', trackId: 'mobile', tier: 'Pro', minutes: 12,
    title: 'Test and release all parts',
    summary: 'Find out before the release whether the app and both servers still fit together.',
    read: [
      'The app works with the server on your Mac. Will the version from the App Store work with the server that you release tonight? You can find out before your users do.',
      { h: 'One test for both servers', p: 'Both servers keep to the same contract, so the same test can check both. It sends real requests, and looks at the status, the fields and the types. Only the address is different. This is called a contract test.' },
      { h: 'The same examples in the app', p: 'Save a real answer for each address as a file, such as `items.json`. A test in the app decodes these files. If somebody renames a field on the server and updates the file, the test of the app fails, before any phone does.' },
      { h: 'The app without a server', p: 'In the tests of the app, replace the network. A `URLProtocol` catches every request and returns whatever you want: a good answer, a 500, or no answer at all. It is the only easy way to see what your app does in the rare cases.' },
      { h: 'A place to rehearse', p: 'Keep a second system with its own database, called staging. Give testers a version of the app from TestFlight that talks to it. Release every change there first.' },
      { h: 'The order of a release', p: 'First the database gets the new column. Then the servers learn to use it. The app comes last. The App Store can spread an update over seven days, and you can pause it when the number of crashes goes up.' },
    ],
    files: [
      {
        name: 'Contract test', lang: 'js',
        code: `// BASE_URL=http://localhost:3000 node --test   Node.js
// BASE_URL=http://localhost:8080 node --test   Spring Boot
import assert from 'node:assert/strict';
import test from 'node:test';

const get = (path, token) =>
  fetch(process.env.BASE_URL + path, {
    headers: { Authorization: \`Bearer \${token}\` },
  });

test('sends the items of a list as the contract says', async () => {
  const response = await get('/lists/7/items', process.env.MIAS_TOKEN);
  assert.equal(response.status, 200);

  const { items } = await response.json();
  assert.ok(items.length > 0, 'the test data has at least one item');
  for (const item of items) {
    assert.match(item.id, /^[0-9a-f-]{36}$/);
    assert.equal(typeof item.name, 'string');
    assert.equal(typeof item.done, 'boolean');
  }
});

test('hides the list from people who are not members', async () => {
  const response = await get('/lists/7/items', process.env.TOMS_TOKEN);
  assert.equal(response.status, 404);
});

test('asks for a sign-in without a good token', async () => {
  const response = await get('/lists/7/items', 'wrong');
  assert.equal(response.status, 401);
});`,
        notes: [
          ['process.env.BASE_URL', 'The same test for both servers, for staging, and even for production.'],
          ['assert.match(item.id', 'Checks the form, and not certain values. So the test data can change.'],
          ['process.env.TOMS_TOKEN', 'The most important test: somebody who is signed in, but not allowed.'],
        ],
      },
      {
        name: 'iPhone app', lang: 'swift',
        code: `import Foundation
import Testing
@testable import Shopping

// Catches every request, so no test needs a network
nonisolated final class FakeNetwork: URLProtocol {
  nonisolated(unsafe) static var answer = (status: 200, body: "{}")

  override class func canInit(with request: URLRequest) -> Bool { true }
  override class func canonicalRequest(
    for request: URLRequest
  ) -> URLRequest { request }
  override func stopLoading() {}

  override func startLoading() {
    let response = HTTPURLResponse(
      url: request.url!, statusCode: Self.answer.status,
      httpVersion: nil, headerFields: nil)!
    client?.urlProtocol(
      self, didReceive: response, cacheStoragePolicy: .notAllowed)
    client?.urlProtocol(self, didLoad: Data(Self.answer.body.utf8))
    client?.urlProtocolDidFinishLoading(self)
  }
}

@MainActor @Suite(.serialized)
struct ShoppingStoreTests {
  let store: ShoppingStore

  init() {
    let settings = URLSessionConfiguration.ephemeral
    settings.protocolClasses = [FakeNetwork.self]
    let api = APIClient(
      baseURL: URL(string: "https://test")!,
      session: URLSession(configuration: settings))
    store = ShoppingStore(api: api, listId: 7)
  }

  @Test func showsTheItems() async {
    FakeNetwork.answer = (200, """
      { "items": [
        { "id": "0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10",
          "name": "Milk", "done": false }
      ] }
      """)
    await store.load()
    #expect(store.items.map(\\.name) == ["Milk"])
  }

  @Test func keepsTheListWhenARefreshFails() async {
    await showsTheItems()
    FakeNetwork.answer = (500, "{}")
    await store.load()
    #expect(store.items.count == 1)
    #expect(store.problem != nil)
  }
}`,
        notes: [
          ['settings.protocolClasses = [FakeNetwork.self]', 'This session asks your class instead of the network.'],
          ['@Suite(.serialized)', 'The tests share one answer, so they have to run one after the other.'],
          ['keepsTheListWhenARefreshFails', 'A rare case that you would hardly ever see by hand.'],
        ],
      },
      {
        name: 'GitHub Actions', lang: 'yaml',
        code: `# Runs the contract test against both servers for every pull request
jobs:
  contract:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        include:
          - { server: node-server, port: 3000 }
          - { server: spring-server, port: 8080 }
    steps:
      - uses: actions/checkout@v7
      - run: docker compose up -d --wait db \${{ matrix.server }}
      - run: node --test contract/
        env:
          BASE_URL: http://localhost:\${{ matrix.port }}
          MIAS_TOKEN: \${{ secrets.TEST_TOKEN_MIA }}
          TOMS_TOKEN: \${{ secrets.TEST_TOKEN_TOM }}`,
        notes: [
          ['matrix:', 'Runs the same steps once for each server.'],
          ['docker compose up -d --wait', 'Starts the database and one server, and waits until both are ready.'],
          ['secrets.TEST_TOKEN_MIA', 'Tokens for test accounts, which exist only in the test system.'],
        ],
      },
    ],
    keyPoints: ['One contract test for every server that keeps to the contract.', 'Test the rare cases of the app with a fake network.', 'Release the database first, then the servers, and the app last.'],
    mistake: 'Testing the new server only with the new app. For the next months, most people use the old one. Keep the last versions of the app, and try them with every new server.',
    challenge: 'Rename a field on your server on purpose, and push it to a branch. Which test fails first, and how long does it take until you know it?',
    exercise: decide('You are responsible for the next release. What do you do?', [
      ['The new version needs the field `quantity` in the database, in the server and in the app. How do you start?',
        ['With the new column in the database, with a default value.', 'The old server ignores it, and nothing breaks. After that, the servers can use it, and the app comes last.'],
        ['With the app, because Apple needs time to check it.', 'Then people have an app that asks for something which does not exist yet.'],
        ['With everything in the same minute.', 'It never is the same minute. And if something fails, you do not know which part it was.']],
      ['The contract test passes for Node.js and fails for Spring Boot: `done` is missing in one answer. The app does not show this field at the moment.',
        ['Stop the release, and correct Spring Boot.', 'Old versions may need the field, and the next one will. A contract with exceptions is not a contract.'],
        ['Remove the check from the test.', 'The test did its job. Without it, a phone would be the first to notice.'],
        ['Release it, because the app does not need the field.', 'You only know one version of the app. Others are still in use.']],
      ['The new app has reached 10 percent of the people, and the number of crashes has doubled.',
        ['Pause the spreading in the App Store, and look for the reason.', 'The other 90 percent keep the good version while you repair it.'],
        ['Wait until all have it, to get better numbers.', 'You would get better numbers and ten times as many angry people.'],
        ['Go back to the last version of the server.', 'The server has not changed. An installed app cannot be taken back, but you can stop it from spreading.']],
      ['On Friday at 17:00, a small correction for the server is ready. All tests pass, and nobody is waiting for it.',
        ['Release it on Monday morning.', 'If something goes wrong, everybody is awake and has time. Nothing is lost by waiting.'],
        ['Release it now, because the tests pass.', 'It will probably be fine. If it is not, somebody loses the weekend for a small correction.'],
        ['Release it now without telling anybody.', 'Then nobody knows where to look when the first message arrives on Saturday.']],
    ]),
    questions: [
      q('Why can one test check both servers?', ['Both keep to the same contract', 'Both are written in the same language', 'Both use the same port'], 'The test speaks only HTTP. It does not know, and does not care, what is behind the address.'),
      q('How do you test what the app does after a 500?', ['With a fake network that returns 500', 'By switching off the server at the right moment', 'By waiting until it happens to a user'], 'With a fake, you can test every rare case, as often as you want, in milliseconds.'),
      q('A new field goes through three systems. Which one is released last?', ['The app', 'The database', 'The server'], 'Everything that the app needs has to be there before the first person has the new version.'),
    ],
  },
  {
    id: 'mb-20', trackId: 'mobile', tier: 'Pro', minutes: 11,
    title: 'Protect your API from fake apps',
    summary: 'Expect requests that do not come from your app, and make sure that they do no harm.',
    read: [
      'Your app is not the only program that can talk to your server. With the right tools, somebody can watch every request of your app, and write a script that sends the same ones. You cannot prevent that. But you can make sure that a script can do no more than a person with your app.',
      { h: 'There are no secrets in an app', p: 'A key inside the app belongs to the public, however well you hide it. So a key can say "this request comes from the app", but it can never prove it. Keys for paid services stay on your server.' },
      { h: 'Four questions for every request', p: 'Who is asking? May this person do this, with exactly this data? Is the input valid? How often have they asked in the last minute? If your server answers these four, a script is not much of a danger any more. The tracks on Node.js and Spring Boot show how to do each of them.' },
      { h: 'Is it really my app?', p: 'For valuable actions, such as a bonus for new members, Apple offers App Attest. The iPhone creates a key that never leaves the device, and Apple confirms that it belongs to your real app. The app then signs important requests with it, and your server checks the signature. It makes fakes expensive. It does not replace any of the four questions.' },
      { h: 'Be careful with pinning', p: 'With certificate pinning, the app accepts only one certain certificate, or a few. That stops some attacks. But if the certificate changes and the app has not been prepared for it, your app stops working on every phone until people update it. For most apps, normal https is the better choice.' },
    ],
    flow: {
      title: 'App Attest: a signature that only the real app can make',
      steps: [
        ['app', 'server', 'I would like to register', 'Once after the installation.'],
        ['server', 'app', 'A random challenge', 'So that nobody can use an old answer again.'],
        ['app', 'apple', 'Confirm my new key', 'The key was created in the secure part of the iPhone.'],
        ['apple', 'app', 'A signed confirmation'],
        ['app', 'server', 'The confirmation', 'The server checks that Apple has signed it, and saves the public key.'],
        ['app', 'server', 'POST /bonus, with a signature', 'Later, for each important request.'],
      ],
    },
    files: [
      {
        name: 'iPhone app', lang: 'swift',
        code: `import CryptoKit
import DeviceCheck

struct Challenge: Decodable {
  let value: String
}

struct Registration: Encodable {
  let keyId: String
  let confirmation: Data
}

struct AppProof {
  let api: APIClient
  let service = DCAppAttestService.shared

  // Once after the installation. Save the key id in the Keychain.
  func register() async throws -> String? {
    guard service.isSupported else { return nil } // as in the Simulator

    let keyId = try await service.generateKey()
    let challenge: Challenge = try await api.send(
      "attest/challenge", method: "POST")
    let hash = Data(SHA256.hash(data: Data(challenge.value.utf8)))
    let confirmation = try await service.attestKey(
      keyId, clientDataHash: hash)

    let body = Registration(keyId: keyId, confirmation: confirmation)
    let _: Challenge = try await api.send(
      "attest/keys", method: "POST", body: body)
    return keyId
  }

  // For each important request
  func signature(for body: Data, keyId: String) async throws -> Data {
    let hash = Data(SHA256.hash(data: body))
    return try await service.generateAssertion(keyId, clientDataHash: hash)
  }
}`,
        notes: [
          ['service.isSupported', 'Not every device can do this. The server must then decide what it still allows.'],
          ['service.attestKey(', 'Asks Apple to confirm the new key.'],
          ['generateAssertion(keyId', 'Signs the content of a request with the key inside the iPhone.'],
        ],
      },
      {
        name: 'Server, step by step', lang: 'text',
        code: `# When an app registers

1. Create a random challenge, and keep it for five minutes.
2. Receive the key id and the confirmation.
3. Check that Apple has signed the confirmation.
4. Check that it contains your challenge and the id of your app.
5. Save the public key and the counter 0 for this person.

# For each important request

1. Check the signature with the public key that you have saved.
2. Check that the counter is higher than the last one, and save it.
3. Then ask the normal four questions:
   - Who is asking?
   - May this person do this, with exactly this data?
   - Is the input valid?
   - How often have they asked in the last minute?`,
        notes: [
          ['3. Check that Apple has signed the confirmation.', 'Use a library for this part. The format is difficult, and mistakes are easy to make.'],
          ['the counter is higher than the last one', 'Somebody who records a request cannot send it a second time.'],
          ['3. Then ask the normal four questions:', 'The real app in the hands of an attacker is still an attacker.'],
        ],
      },
    ],
    keyPoints: ['Everything inside an app is public.', 'Who, may they, is it valid, how often: ask this for every request.', 'App Attest makes fakes harder, and replaces nothing.'],
    mistake: 'Relying on "nobody knows this address". Whoever uses your app can see all addresses that it calls. An address is never a protection.',
    challenge: 'Look at the traffic of your own app with a tool such as Proxyman. Then repeat one request with `curl`, and change a number in it. What does your server say?',
    exercise: decide('Somebody attacks your shopping app. How do you react?', [
      ['A script signs in with thousands of passwords that were stolen from other websites.',
        ['Limit the attempts for each account and address, and offer passkeys.', 'The script becomes slow and useless, and people with a passkey have no password that can be stolen.'],
        ['Hide the address for signing in.', 'The app needs the address, so everybody can find it.'],
        ['Lock every account after one wrong password.', 'Then the attacker can lock out all of your users with a single script.']],
      ['New members get a bonus of 10 dollars. Somebody creates 3,000 accounts in one night.',
        ['Give the bonus only with App Attest, and once for each device.', 'Now the attacker needs 3,000 real iPhones. That is no longer worth it.'],
        ['Check in the app whether it was installed for the first time.', 'The script does not use your app at all.'],
        ['End the bonus for everybody.', 'It works, but your honest new members pay the price.']],
      ['Somebody reads the lists of strangers by counting up the number in `/lists/1`, `/lists/2` and so on.',
        ['Check on the server whether the person belongs to the list.', 'This is the hole. Everything else would only make it harder to find.'],
        ['Use long random ids instead of numbers.', 'It helps a little, and it is a good habit. But an id can leak, and then the list is open.'],
        ['Ask for the password again before each list.', 'Honest people suffer, and the attacker has a valid password of their own.']],
      ['The key for your maps service was found in the app. The bill for this month is 4,000 dollars.',
        ['Block the key now, and ask the maps service from your server.', 'First stop the damage. Then move the new key to a place where nobody can read it.'],
        ['Hide the new key better in the next version.', 'Somebody will find that one too. And the old key still works.'],
        ['Wait for the update, and block the old key in a month.', 'That would be another 4,000 dollars, or more.']],
    ]),
    questions: [
      q('What does App Attest prove?', ['That a request comes from your real app on a real device', 'That the person has paid for the app', 'That the content of the request is correct'], 'It says nothing about the person or the data. You still have to check both.'),
      q('Your app uses a key for a paid service. Where should it be?', ['On your server, which calls the service', 'In the app, in encrypted form', 'In the settings of the App Store'], 'If the app can decrypt it, everybody with the app can do it too.'),
      q('What is the risk of certificate pinning?', ['A new certificate can lock out all installed apps', 'It makes https slower on old iPhones', 'Apple refuses apps that use it'], 'The certificate changes on the server at once, and the apps only when people update them.'),
    ],
  },
];
