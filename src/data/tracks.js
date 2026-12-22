export const TIERS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'];

// A track can give its four levels names of its own, in `stages`.
export const levelName = (track, tier) => track.stages?.[TIERS.indexOf(tier)].name ?? tier;

// Every path starts with GitHub. `then` lists the tracks that follow after its certification.
export const PATHS = {
  web: {
    id: 'web', name: 'Web path', goal: 'Websites and web apps', summary: 'Build websites and web apps.',
    tracks: ['github', 'react', 'nextjs'], then: ['senior'], exam: 'path-web',
  },
  ios: {
    id: 'ios', name: 'iOS path', goal: 'iPhone and iPad apps', summary: 'Build iPhone and iPad apps.',
    tracks: ['github', 'swift', 'swiftui'], then: ['mobile', 'senior'], exam: 'path-ios',
  },
  backend: {
    id: 'backend', name: 'Backend path', goal: 'Servers and APIs', summary: 'Build the servers behind websites and apps.',
    tracks: ['github', 'nodejs', 'springboot'], then: ['mobile', 'senior'], exam: 'path-backend',
  },
};

// `prepare` lists lessons of another track that a track builds on.
const JAVASCRIPT_BASICS = ['rx-1', 'rx-2', 'rx-3'];

export const TRACKS = [
  {
    id: 'github', name: 'GitHub', code: 'Gh', lang: 'bash',
    description: 'Save your work, team up and ship automatically. Every developer uses this every day.',
    headline: 'A history of every change, shared with your team',
    primer: 'Git records snapshots of your project, so you can always see what changed and go back. GitHub shares that history with other people and adds reviews, automatic tests and releases. Start here whichever path you choose, because you will use it in every project that follows.',
    pillars: ['Save your work in small commits with clear messages.', 'Use branches and pull requests to change things safely.', 'Let GitHub Actions test and release your code.'],
    needs: 'Nothing. Start here.',
  },
  {
    id: 'react', name: 'React', code: 'Re', lang: 'jsx',
    description: 'Learn HTML, CSS and JavaScript from zero, then build interfaces out of components.',
    headline: 'Interfaces made of small, reusable parts',
    primer: 'React lets you describe what the screen should look like for the data you have. When the data changes, React updates the page. The first lessons teach the HTML, CSS and JavaScript you need, and you can run that code right here.',
    pillars: ['Components are functions that return markup.', 'Props flow down, and events flow up.', 'State changes, and the screen follows.'],
    needs: 'Nothing. It begins with HTML.',
    playground: { name: 'StackBlitz', url: 'https://react.new' },
  },
  {
    id: 'nextjs', name: 'Next.js', code: 'Nx', lang: 'jsx',
    description: 'Turn React components into complete, fast websites with pages, data and a server.',
    headline: 'React for whole websites',
    primer: 'Next.js adds what React leaves out: pages, data loading, forms that save and deployment. Components run on the server unless you say otherwise, so pages load quickly and your secrets stay private.',
    pillars: ['Folders become addresses.', 'Work on the server first, and use the browser only for interaction.', 'Send the page at once, and stream the slow parts.'],
    needs: 'React, up to "Forms and sharing state".',
  },
  {
    id: 'swift', name: 'Swift', code: 'Sw', lang: 'swift',
    description: 'The language behind iPhone apps, from your first variable to safe parallel code.',
    headline: 'A language that catches mistakes early',
    primer: 'Swift is the language Apple platforms are written in. It is strict in a helpful way: many bugs that would crash other programs show up as errors before your code even runs. Learn the language here first, and SwiftUI will make much more sense.',
    pillars: ['Every value has a type, and Swift usually works it out.', 'Optionals make it impossible to forget a missing value.', 'Structs and enums model your ideas clearly.'],
    needs: 'Nothing. No programming experience needed.',
    playground: { name: 'SwiftFiddle', url: 'https://swiftfiddle.com' },
  },
  {
    id: 'swiftui', name: 'SwiftUI', code: 'UI', lang: 'swift',
    description: 'Design real app screens with views, state, navigation and smooth performance.',
    headline: 'Describe the screen, and SwiftUI draws it',
    primer: 'You describe how your interface looks for a given state, and SwiftUI keeps the screen up to date. Views are small structs, which are cheap to create and easy to combine. You need a Mac with Xcode to run these examples.',
    pillars: ['Views are lightweight structs, not long-lived objects.', 'State has one owner, and other views borrow it.', 'Swift 6 checks that your interface code is thread-safe.'],
    needs: 'Swift, up to "Closures". A Mac with Xcode.',
  },
  {
    id: 'nodejs', name: 'Node.js', code: 'No', lang: 'js',
    description: 'Build servers with JavaScript: an API, a database, sign-in, tests and a container.',
    headline: 'JavaScript on the server',
    primer: 'Node.js runs JavaScript outside the browser. In this track, you write a server that keeps data in a database, knows who is asking and is ready for the internet. Websites and phone apps can both use it.',
    pillars: ['One thread looks after thousands of people, because it never waits idly.', 'Check everything that comes from outside.', 'A server is finished when it can be tested, restarted and watched.'],
    needs: 'Three JavaScript lessons from the React track.',
    prepare: JAVASCRIPT_BASICS,
  },
  {
    id: 'springboot', name: 'Spring Boot', code: 'Sb', lang: 'java',
    description: 'Start with the basics of Java, and build servers the way many companies do.',
    headline: 'Java servers with the wiring done for you',
    primer: 'Many banks, shops and public offices run on Java and Spring. Spring Boot creates the parts of your server and connects them, so you can concentrate on the rules of your business. The first two lessons teach the Java that you need.',
    pillars: ['Say what a class needs, and Spring brings it.', 'Let the database and transactions protect your data.', 'Use what is already there for security, monitoring and tests.'],
    needs: 'Nothing. It begins with Java.',
  },
  {
    id: 'mobile', name: 'Mobile + backend', code: 'Mb', lang: 'swift',
    description: 'One iPhone app and its server, step by step, with Node.js and Spring Boot side by side.',
    headline: 'How an app and its server work together',
    primer: 'Mia and Tom share a shopping list. She adds milk on her phone, and it appears on his. This track follows that one app from its first request to its release. You see the Swift code of the app, and next to it the same server in Node.js and in Spring Boot.',
    pillars: ['The app shows and asks. The server checks and decides.', 'Networks fail, so plan for no answer and for the same request twice.', 'Old versions of the app stay on phones for years, so change the server with care.'],
    needs: 'SwiftUI or one of the backend tracks. Notes next to the code explain the other side.',
    stages: [
      { name: 'Connect', summary: 'Let the app and the server talk to each other.' },
      { name: 'Trust', summary: 'Know who is asking, and refuse the rest.' },
      { name: 'Live', summary: 'Work offline, and show changes at once.' },
      { name: 'Together', summary: 'Plan, test and release both sides.' },
    ],
  },
  {
    id: 'senior', name: 'Senior skills', code: 'Sr', lang: 'js',
    description: 'What the other tracks leave out: databases, security, architecture, running software and leading people.',
    headline: 'From writing code to owning the result',
    primer: 'Knowing a framework well makes you a good developer. A senior role asks for more: code that others can change, systems that keep running and decisions that people can follow. These lessons work for websites, for iPhone apps and for servers. The examples use JavaScript and SQL.',
    pillars: ['Own the problem, not only the ticket.', 'Every choice has a price, so say what it is.', 'Help the whole team get better.'],
    needs: 'One finished path, or a few projects of your own. If JavaScript is new to you, read three lessons of the React track first.',
    prepare: JAVASCRIPT_BASICS,
    stages: [
      { name: 'Craft', summary: 'Write code that other people can change.' },
      { name: 'Systems', summary: 'Understand everything behind the screen.' },
      { name: 'Production', summary: 'Keep software fast, safe and running.' },
      { name: 'Leadership', summary: 'Plan, decide and help others grow.' },
    ],
    challengeTitle: 'Do it for real',
  },
];
