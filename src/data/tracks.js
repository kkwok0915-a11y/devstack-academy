export const TIERS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'];

// A track can give its four levels names of its own, in `stages`.
export const levelName = (track, tier) => track.stages?.[TIERS.indexOf(tier)].name ?? tier;

// Both learning paths start with GitHub and lead to the senior skills. Backend tracks are optional.
export const AFTER_PATHS = 'senior';
export const PATHS = {
  web: { id: 'web', name: 'Web path', goal: 'Websites and web apps', summary: 'Build websites and web apps.', tracks: ['github', 'react', 'nextjs'], exam: 'path-web' },
  ios: { id: 'ios', name: 'iOS path', goal: 'iPhone and iPad apps', summary: 'Build iPhone and iPad apps.', tracks: ['github', 'swift', 'swiftui'], exam: 'path-ios' },
};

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
    id: 'senior', name: 'Senior skills', code: 'Sr', lang: 'js',
    description: 'What the other tracks leave out: databases, security, architecture, running software and leading people.',
    headline: 'From writing code to owning the result',
    primer: 'Knowing a framework well makes you a good developer. A senior role asks for more: code that others can change, systems that keep running and decisions that people can follow. These lessons work for websites and for iPhone apps. The examples use JavaScript and SQL.',
    pillars: ['Own the problem, not only the ticket.', 'Every choice has a price, so say what it is.', 'Help the whole team get better.'],
    needs: 'One finished path, or a few projects of your own. If you come from Swift, read the three JavaScript lessons in the React track first.',
    stages: [
      { name: 'Craft', summary: 'Write code that other people can change.' },
      { name: 'Systems', summary: 'Understand everything behind the screen.' },
      { name: 'Production', summary: 'Keep software fast, safe and running.' },
      { name: 'Leadership', summary: 'Plan, decide and help others grow.' },
    ],
    challengeTitle: 'Do it for real',
  },
  {
    id: 'springboot', name: 'Spring Boot', code: 'Sb', lang: 'java', extra: true,
    description: 'Build Java backends with dependency injection, databases and security.',
    headline: 'Java servers with the wiring done for you',
    primer: 'Spring creates the parts of your application and connects them, so you can concentrate on the rules of your business. This is an optional track for people who want to work on backends.',
    pillars: ['Constructor injection keeps classes easy to test.', 'Spring Data and transactions protect your data.', 'Virtual threads and Actuator prepare you for production.'],
    needs: 'Some Java.',
  },
  {
    id: 'nodejs', name: 'Node.js', code: 'No', lang: 'js', extra: true,
    description: 'Run JavaScript on a server, and understand the event loop, streams and memory.',
    headline: 'JavaScript outside the browser',
    primer: 'Node.js runs your JavaScript on one main thread and handles thousands of connections by never waiting idly. This is an optional track that goes well with Next.js.',
    pillars: ['Non-blocking work lets one server handle many users.', 'Know the event loop to avoid surprising bugs.', 'Move heavy calculation to worker threads.'],
    needs: 'The JavaScript lessons in the React track.',
  },
];
