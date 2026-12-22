import { q, fill, terminal } from './helpers.js';

// The Spring Boot track, from the first server to production.
export const SPRINGBOOT_LESSONS = [
  {
    id: 'sb-j1', trackId: 'springboot', tier: 'Beginner', minutes: 11,
    title: 'Java basics: values, methods and records',
    summary: 'Read and write simple Java, even if this is your first language with types.',
    read: [
      'Spring Boot is written in Java. The language has been around since 1995, and banks, shops and airlines run on it. Modern Java is much shorter than its reputation. If you know Swift or JavaScript, most of it will look familiar.',
      { h: 'Everything has a type', p: 'You write the type in front of the name: `int count = 3;` or `String name = "Mia";`. With `var`, Java works out the type from the value, and it stays fixed after that. Types with a small letter, such as `int`, `double` and `boolean`, are simple values. Types with a capital letter, such as `String`, are objects. A variable for an object can also be `null`, which means that there is nothing in it.' },
      { h: 'Records hold data', p: 'A record is a small class for data that never changes. One line gives you a constructor, a method to read each part and a useful text when you print it. If you want to change something, you create a new record. If you come from Swift, think of a struct in which every property is a `let`.' },
      { h: 'Classes do the work', p: 'A class keeps data together with the methods that use it. `private` hides a part from the outside, and `final` means that a variable is set only once. In Spring Boot, classes hold your rules, and records carry the data between them.' },
      { h: 'Run it', p: 'Install a JDK, version 25, which gets updates for years. Save the code as `Main.java`, and run it with `java Main.java`. Since Java 25, a small program needs no class around `main`. In most projects you will still see the long form, `public static void main(String[] args)`. It does the same job.' },
    ],
    code: `record Item(String name, int quantity, boolean done) {

  Item {
    if (quantity < 1) {
      throw new IllegalArgumentException("Quantity must be 1 or more");
    }
  }

  Item finished() {
    return new Item(name, quantity, true);
  }
}

void main() {
  var milk = new Item("Milk", 2, false);
  var bought = milk.finished();

  IO.println(milk);            // Item[name=Milk, quantity=2, done=false]
  IO.println(bought.done());   // true

  String amount = switch (milk.quantity()) {
    case 1 -> "one";
    case 2, 3 -> "a few";
    default -> "many";
  };
  IO.println(amount);          // a few
}`,
    notes: [
      ['record Item(String name, int quantity, boolean done)', 'Three parts, and Java writes the constructor and the methods to read them.'],
      ['if (quantity < 1)', 'Runs for every new item, so an item with a wrong quantity can never exist.'],
      ['return new Item(name, quantity, true)', 'The old item stays as it is. You get a changed copy.'],
      ['case 2, 3 -> "a few"', 'A switch can give back a value. With the arrow, you need no `break`.'],
    ],
    keyPoints: ['Every variable has a type, even if you write `var`.', 'Use records for data, and classes for work.', 'Check the data when an object is created.'],
    mistake: 'Comparing text with `==`. For objects, `==` asks whether both are the very same object in memory. Write `name.equals("Milk")` to compare the letters.',
    exercise: fill('Write a record for a product. Prices are in cents.', `⟦record⟧ Product(⟦String⟧ name, ⟦int⟧ cents) {

  ⟦boolean⟧ isFree() {
    ⟦return⟧ cents == 0;
  }

  Product withDiscount(int percent) {
    return ⟦new⟧ Product(name, cents * (100 - percent) / 100);
  }
}

void main() {
  ⟦var¦Product⟧ coffee = new Product("Coffee", 450);
  IO.println(coffee.withDiscount(10).⟦cents()⟧);   // 405
}`, 'You read a part of a record by calling a method with its name.'),
    questions: [
      q('`Item` is a record. You print `new Item("Milk", 2, false)`. What appears?', ['Item[name=Milk, quantity=2, done=false]', 'The address of the object in memory', 'An error, because it has no text'], 'A record brings a readable text with it. A normal class prints something like `Item@1b6d3586`.'),
      q('How do you check in Java whether the text in `name` is "Milk"?', ['name.equals("Milk")', 'name == "Milk"', 'name = "Milk"'], '`==` compares the objects, not the letters. It sometimes works by luck, and that makes the bug hard to find.'),
      q('You want to mark an item as done, and `Item` is a record. What do you do?', ['Create a new Item with the changed value', 'Write item.done = true', 'Call item.setDone(true)'], 'Records never change. That is why several threads can use the same one without trouble.'),
    ],
  },
  {
    id: 'sb-j2', trackId: 'springboot', tier: 'Beginner', minutes: 11,
    title: 'Java basics: lists, streams and missing values',
    summary: 'Filter and change lists, and handle values that may not be there.',
    read: [
      'Most server code does the same few things: take a list, keep a part of it, change the shape and send it on. Java has good tools for this, and they look a lot like `filter` and `map` in Swift and JavaScript.',
      { h: 'Lists and maps', p: '`List.of("a", "b")` makes a list that cannot be changed. Use `new ArrayList<>()` when you need to add things later. The type between the angle brackets says what is inside, so a `List<Item>` holds items and nothing else. A `Map` finds a value by its key, like a dictionary in Swift.' },
      { h: 'Streams', p: 'Call `stream()` on a list, add steps such as `filter`, `map` and `sorted`, and finish with `toList()`. The original list stays as it is. `Item::name` is a short way to write `item -> item.name()`.' },
      { h: 'Values that may be missing', p: 'A method that may find nothing should return an `Optional<Item>`. The caller then has to say what happens when it is empty, for example with `orElse(...)` or `orElseThrow(...)`. That is much safer than `null`, which leads to the famous `NullPointerException`.' },
      { h: 'Exceptions', p: 'When something goes wrong, you `throw` an exception. It travels up through all the methods that are waiting, until one of them catches it. In Spring Boot, you rarely write `try` and `catch` yourself. One central place turns exceptions into good answers, as you will see later in this track.' },
    ],
    code: `record Item(String name, String aisle, int cents) {}

void main() {
  List<Item> items = List.of(
      new Item("Milk", "Dairy", 180),
      new Item("Cheese", "Dairy", 650),
      new Item("Apples", "Fruit", 320));

  List<String> dairy = items.stream()
      .filter(item -> item.aisle().equals("Dairy"))
      .map(Item::name)
      .sorted()
      .toList();
  IO.println(dairy);   // [Cheese, Milk]

  int total = items.stream().mapToInt(Item::cents).sum();
  IO.println(total);   // 1150

  Map<String, List<Item>> byAisle = items.stream()
      .collect(Collectors.groupingBy(Item::aisle));
  IO.println(byAisle.get("Fruit").size());   // 1

  Optional<Item> bread = items.stream()
      .filter(item -> item.name().equals("Bread"))
      .findFirst();
  IO.println(bread.map(Item::cents).orElse(0));   // 0
}`,
    notes: [
      ['.filter(item -> item.aisle().equals("Dairy"))', 'Keeps only the items for which the answer is true.'],
      ['.map(Item::name)', 'Turns each item into its name.'],
      ['Collectors.groupingBy(Item::aisle)', 'Makes one list for each aisle.'],
      ['bread.map(Item::cents).orElse(0)', 'There is no bread, so the result is 0. No check for `null` is needed.'],
    ],
    keyPoints: ['A stream reads a list and gives you a new result.', 'Return an `Optional` when there may be nothing.', '`List.of` makes a list that cannot change.'],
    mistake: 'Calling `optional.get()` without looking first. If it is empty, that throws an exception, and you are no better off than with `null`. Use `orElse`, `orElseThrow` or `ifPresent`.',
    exercise: fill('Find out what is still open on the shopping list.', `record Item(String name, boolean done, int cents) {}

⟦List⟧<String> openNames(List<Item> items) {
  return items.⟦stream()⟧
      .⟦filter⟧(item -> !item.done())
      .⟦map⟧(Item⟦::⟧name)
      .⟦toList()⟧;
}

⟦Optional⟧<Item> mostExpensive(List<Item> items) {
  return items.stream().max(Comparator.comparingInt(Item::cents));
}

void main() {
  var items = List.of(new Item("Milk", true, 180), new Item("Bread", false, 390));
  IO.println(openNames(items));                                            // [Bread]
  IO.println(mostExpensive(List.of()).map(Item::name).⟦orElse⟧("Nothing"));   // Nothing
}`, 'First keep the open items, then take their names, and finish with a list.'),
    questions: [
      q('What happens to `items` when you call `items.stream().filter(...).toList()`?', ['Nothing, you get a new list', 'The other items are removed from it', 'It is sorted at the same time'], 'A stream only reads. The result is a list of its own.'),
      q('A method looks for a user by email and may find nobody. What should it return?', ['Optional<User>', 'null when nobody is found', 'A user with empty fields'], 'The type tells every caller that the result can be missing, and the compiler makes them deal with it.'),
      q('What does `Item::name` mean?', ['The same as item -> item.name()', 'A copy of the name of the class', 'A check whether the item has a name'], 'It is a short way to pass on a method. JavaScript would write `(item) => item.name`.'),
    ],
  },
  {
    id: 'sb-b1', trackId: 'springboot', tier: 'Beginner', minutes: 9,
    title: 'Your first Spring Boot app',
    summary: 'Create a project, start it and open your first address.',
    read: [
      'Spring Boot takes care of the parts that every server needs: the web server, JSON, the connection to the database, security and logs. You add a starter for each thing that you want, and it comes with sensible settings. You write only what is special about your project.',
      { h: 'Create a project', p: 'Open start.spring.io. Choose Maven, Java, the newest stable version of Spring Boot and Java 25. Name the project `shop`, add "Spring Web", and download it. You get a zip file. Unpack it, and open the folder in IntelliJ IDEA or Visual Studio Code.' },
      { h: 'What is inside', p: 'Your code lives in `src/main/java`, the settings in `src/main/resources` and the tests in `src/test/java`. The file `pom.xml` lists the starters, much like `package.json` in Node.js. `mvnw` is a small script that downloads the right version of Maven, so you do not have to install it.' },
      { h: 'What the @ signs do', p: 'A word that starts with `@` is an annotation. It tells Spring something about your code. `@SpringBootApplication` marks the start of the program. Spring then looks through this package and all packages below it. It finds classes such as the ones with `@RestController`, creates one object of each and connects them.' },
      { h: 'Imports', p: 'The examples in this track leave out the `import` lines to save space. Your editor adds them for you. If it offers several, choose the one that starts with `org.springframework` or `java.util`.' },
    ],
    code: `@SpringBootApplication
public class ShopApplication {

  public static void main(String[] args) {
    SpringApplication.run(ShopApplication.class, args);
  }
}

// In a file of its own: HelloController.java
@RestController
class HelloController {

  @GetMapping("/hello")
  Map<String, String> hello() {
    return Map.of("message", "Hello from Spring Boot");
  }
}`,
    notes: [
      ['@SpringBootApplication', 'The start of the program. Keep this class in the top package, above all others.'],
      ['SpringApplication.run(', 'Starts Spring, which starts a web server on port 8080.'],
      ['@GetMapping("/hello")', 'This method answers `GET /hello`.'],
      ['Map.of("message", "Hello from Spring Boot")', 'Spring turns the map into JSON.'],
    ],
    keyPoints: ['A starter brings everything that belongs to one topic.', 'Spring finds your classes by their annotations.', 'The server listens on port 8080 unless you change it.'],
    mistake: 'Putting a controller into a package next to the main class instead of below it. Spring does not look there, and every request ends with 404. Everything belongs into the package of the main class, or into one below it.',
    exercise: terminal('You have unpacked the project `shop`. Start it, try it and build it.', [
      ['Go into the folder "shop"', '^cd (\\./)?shop/?$', '', 'cd shop'],
      ['Start the server with the Maven script', '^\\./mvnw spring-boot:run$', 'Tomcat started on port 8080 (http) with context path \'/\'\nStarted ShopApplication in 1.4 seconds', './mvnw spring-boot:run'],
      ['In a second window: ask for /hello', '^curl (-i |-s )?(http://)?localhost:8080/hello$', '{"message":"Hello from Spring Boot"}', 'curl localhost:8080/hello'],
      ['Run the tests', '^\\./mvnw (clean )?test$', 'Tests run: 1, Failures: 0, Errors: 0, Skipped: 0\nBUILD SUCCESS', './mvnw test'],
      ['Build one file that contains everything', '^\\./mvnw (clean )?package$', 'Building jar: target/shop-0.0.1-SNAPSHOT.jar\nBUILD SUCCESS', './mvnw package'],
      ['Start that file with Java', '^java -jar (\\./)?target/shop-0\\.0\\.1-SNAPSHOT\\.jar$', 'Started ShopApplication in 1.1 seconds', 'java -jar target/shop-0.0.1-SNAPSHOT.jar'],
    ]),
    questions: [
      q('What does a starter give you?', ['The libraries for one topic, with sensible settings', 'A finished example that you can change', 'A faster way to start your computer for work'], 'For example, the web starter brings a web server and JSON, already connected.'),
      q('Which file corresponds to `package.json` in a Node.js project?', ['pom.xml', 'mvnw', 'application.yaml'], 'It lists what the project needs. `application.yaml` holds the settings, and `mvnw` is the script that starts Maven.'),
      q('Your controller compiles, but its address returns 404. What do you check first?', ['Whether it is in the package of the main class or below', 'Whether the database is running', 'Whether port 8080 is free'], 'Spring looks for your classes only from the main class downwards.'),
    ],
  },
  {
    id: 'sb-1', trackId: 'springboot', tier: 'Beginner', minutes: 8,
    title: 'Controllers that return data',
    summary: 'Answer requests with JSON, and read values from the address.',
    read: [
      'In the last lesson, you opened your first address. This one looks more closely at controllers, the classes that receive requests and return data.',
      { h: 'What happens to a request', p: 'Tomcat, the web server inside your app, receives the request. Spring looks for the method that fits the path, fills in its parameters and calls it. A library called Jackson turns the object that you return into JSON. You only write the method.' },
      { h: 'Values from the address', p: '`@PathVariable` takes a part of the path, such as the 42 in `/api/courses/42`. `@RequestParam` takes what follows the question mark, as in `/api/courses?level=pro`. Spring turns the text into a number or a date for you. If that does not work, the client gets a 400.' },
      { h: 'Send a record, and not a table', p: 'Write a small record for each answer. Such a record is often called a DTO, a data transfer object. If you return the class of a database table instead, internal fields get out, and every change to the table changes your API.' },
      { h: 'Old and new names', p: 'Since Spring Boot 4, the starter for this is called `spring-boot-starter-webmvc`. In older projects and tutorials, you will find `spring-boot-starter-web`.' },
    ],
    code: `@RestController
@RequestMapping("/api/courses")
class CourseController {

  record CourseDto(long id, String title, String level) {}

  private static final List<CourseDto> COURSES = List.of(
      new CourseDto(1, "Java basics", "beginner"),
      new CourseDto(2, "Virtual threads", "pro"));

  // GET /api/courses?level=pro
  @GetMapping
  List<CourseDto> list(
      @RequestParam(defaultValue = "beginner") String level) {
    return COURSES.stream()
        .filter(course -> course.level().equals(level))
        .toList();
  }

  // GET /api/courses/2
  @GetMapping("/{id}")
  CourseDto one(@PathVariable long id) {
    return COURSES.stream()
        .filter(course -> course.id() == id)
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}`,
    notes: [
      ['@RequestMapping("/api/courses")', 'The start of the address for all methods in this class.'],
      ['@RequestParam(defaultValue = "beginner")', 'Used when the address has no `level`.'],
      ['@PathVariable long id', 'Takes the value from the address, already as a number.'],
      ['new ResponseStatusException(HttpStatus.NOT_FOUND)', 'The client gets a 404.'],
    ],
    keyPoints: ['The method returns an object, and Spring writes the JSON.', '`@PathVariable` for the path, `@RequestParam` for what follows the question mark.', 'Return a record that you made for this answer.'],
    mistake: 'Returning database classes directly. Internal fields, such as the hash of a password, end up in the JSON, and nobody notices for months.',
    exercise: fill('Write a controller for books. `/books?author=Mia` lists the books of one author, and `/books/7` shows one book.', `⟦@RestController⟧
⟦@RequestMapping⟧("/books")
class BookController {

  ⟦record⟧ BookDto(long id, String title) {}

  private final BookService books;

  BookController(BookService books) { this.books = books; }

  ⟦@GetMapping⟧
  List<BookDto> byAuthor(⟦@RequestParam⟧ String author) {
    return books.by(author);
  }

  @GetMapping("/⟦{id}⟧")
  BookDto one(⟦@PathVariable⟧ long id) {
    return books.find(id);
  }
}`, 'The author comes after the question mark, and the id is a part of the path.'),
    questions: [
      q('What does Spring do with an object that you return from a `@RestController`?', ['It converts it to JSON', 'It looks for a template with that name', 'It saves it to the database'], 'The library Jackson writes the JSON into the body of the answer.'),
      q('How do you read the 5 from `/api/courses?page=5`?', ['With @RequestParam', 'With @PathVariable', 'With @RequestBody'], 'Everything after the question mark is a request parameter. `@PathVariable` is for parts of the path.'),
      q('Somebody opens `/api/courses/abc`, and the method wants a `long`. What happens?', ['The client gets a 400', 'The method gets the number 0', 'The server stops'], 'Spring cannot turn "abc" into a number, so it refuses the request before your method runs.'),
    ],
  },
  {
    id: 'sb-2', trackId: 'springboot', tier: 'Beginner', minutes: 8,
    title: 'Constructor injection',
    summary: 'Say what a class needs, and let Spring bring it.',
    read: [
      'A controller needs a service, and the service needs a repository. Who creates these objects and connects them? In Spring, you do not. You only say in the constructor what a class needs, and Spring brings it. This is called dependency injection.',
      { h: 'Beans', p: 'Spring creates one object of each class that has an annotation such as `@Service`, `@Repository` or `@RestController`. Such an object is called a bean. If a bean needs another one, Spring creates that one first. If something is missing, the app does not start, and the message says what it is.' },
      { h: 'Why the constructor', p: 'You will also see `@Autowired` directly on a field. The constructor is better. The fields can be `final`, nobody can forget a part, and in a test you simply write `new EnrollmentService(fake)`, without starting Spring.' },
      { h: 'One object for everybody', p: 'There is only one object of each service, and many requests use it at the same time. So never keep something about a single request in a field, such as the current user. The next request would see it.' },
    ],
    code: `@Service
public class EnrollmentService {

  private final CourseRepository courses;

  public EnrollmentService(CourseRepository courses) {
    this.courses = courses;
  }

  public boolean isOpen(long courseId) {
    return courses.findById(courseId)
        .map(course -> course.freeSeats() > 0)
        .orElse(false);
  }
}`,
    notes: [
      ['@Service', 'Tells Spring to create one object of this class.'],
      ['private final CourseRepository courses', '`final` means that it is set once and never changes.'],
      ['public EnrollmentService(CourseRepository courses)', 'Spring sees what is needed, and passes it in.'],
    ],
    keyPoints: ['The constructor says what a class needs.', 'Spring creates one object of each bean, and shares it.', 'In a test, you pass in a stand-in with `new`.'],
    mistake: 'Creating a dependency yourself, as in `new CourseRepository()` inside the service. You can no longer replace it in a test, and Spring cannot add transactions or security to it.',
    exercise: fill('Write a service that sends invitations. It needs a repository and a mailer.', `⟦@Service⟧
public class InvitationService {

  private ⟦final⟧ MemberRepository members;
  private final Mailer mailer;

  ⟦public⟧ InvitationService(MemberRepository members, ⟦Mailer⟧ mailer) {
    this.⟦members⟧ = members;
    this.mailer = ⟦mailer⟧;
  }

  public void invite(String email) {
    members.save(⟦new⟧ Member(email));
    mailer.sendInvitation(email);
  }
}`, 'The constructor receives both parts, and keeps them in fields that never change.'),
    questions: [
      q('Why is constructor injection better than `@Autowired` on a field?', ['The fields can be final, and tests need no Spring', 'The application starts twice as fast', 'Two classes can then depend on each other'], 'The object is complete as soon as it is created, and in a test you can pass in fakes.'),
      q('A class has exactly one constructor. Does it need `@Autowired`?', ['No, Spring uses it automatically', 'Yes, or the app will not start', 'Only if the class is a service'], 'Spring injects through the only constructor by itself.'),
      q('Why must a service not keep the current user in a field?', ['All requests share the same object', 'Fields in a service cannot be changed', 'Spring deletes the fields after each request'], 'Mia\'s request could read the name that Tom\'s request has just written.'),
    ],
  },
  {
    id: 'sb-i1', trackId: 'springboot', tier: 'Intermediate', minutes: 10,
    title: 'Create, change and delete',
    summary: 'Read JSON from a request, and answer with the right status code.',
    read: [
      'Reading data is only one half of an API. This lesson adds the other half: creating, changing and deleting.',
      { h: 'From JSON to Java', p: 'Put `@RequestBody` in front of a parameter, and Spring turns the JSON into an object of that type. A small record for each kind of request works best. It lists exactly the fields that a client may send, and nothing else.' },
      { h: 'Answer with the right code', p: 'A method that returns an object answers with 200. After you have created something, return `ResponseEntity.created(address).body(item)`. That sends 201 and a header called `Location` with the address of the new item. After you have deleted something, there is nothing to send, and 204 says exactly that.' },
      { h: 'Change only a part', p: '`PUT` replaces the whole item, and `PATCH` changes only what is sent. In the record for a PATCH, use `Boolean` and `Integer` instead of `boolean` and `int`. They can be `null`, which tells you that this field was not sent.' },
      { h: 'When it does not exist', p: 'Throw an exception of your own, such as `ItemNotFound`, and put `@ResponseStatus(HttpStatus.NOT_FOUND)` on it. Spring turns it into a 404. The controller stays free of `if` and `else` for errors.' },
    ],
    code: `@RestController
@RequestMapping("/items")
class ItemController {

  record NewItem(String name, int quantity) {}
  record ItemChanges(Boolean done, Integer quantity) {}

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @PostMapping
  ResponseEntity<Item> add(@RequestBody NewItem input) {
    Item item = service.add(input.name(), input.quantity());
    URI address = URI.create("/items/" + item.id());
    return ResponseEntity.created(address).body(item);
  }

  @PatchMapping("/{id}")
  Item change(@PathVariable long id, @RequestBody ItemChanges changes) {
    return service.change(id, changes.done(), changes.quantity());
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long id) {
    service.delete(id);
  }
}

@ResponseStatus(HttpStatus.NOT_FOUND)
class ItemNotFound extends RuntimeException {}`,
    notes: [
      ['@RequestBody NewItem input', 'Reads the JSON from the request into a record.'],
      ['ResponseEntity.created(', 'Status 201, and the address of the new item in the header `Location`.'],
      ['record ItemChanges(Boolean done, Integer quantity)', 'A field that was not sent is `null`, so the service leaves it alone.'],
      ['@ResponseStatus(HttpStatus.NOT_FOUND)', 'Whenever this exception is thrown, the client gets a 404.'],
    ],
    keyPoints: ['Use one record for each kind of request.', '201 for created, 204 for deleted.', 'Throw an exception for "not found", and let Spring choose the answer.'],
    mistake: 'Taking the user id from the body, as in `{ "userId": 42 }`. Anybody can write any number there. Take it from the token of the person who has signed in.',
    exercise: fill('Write the controller for shopping lists.', `@RestController
@RequestMapping("⟦/lists⟧")   // for example: DELETE /lists/7
class ListController {

  record NewList(String name) {}

  private final ListService service;

  ListController(ListService service) { this.service = service; }

  ⟦@PostMapping⟧
  ResponseEntity<ShoppingList> add(⟦@RequestBody⟧ NewList input) {
    ShoppingList list = service.add(input.⟦name()⟧);
    return ResponseEntity.⟦created⟧(URI.create("/lists/" + list.id())).body(list);
  }

  ⟦@DeleteMapping⟧("/{id}")
  @ResponseStatus(HttpStatus.⟦NO_CONTENT⟧)
  void delete(⟦@PathVariable⟧ long id) {
    service.delete(id);
  }
}`, 'Data from the body and data from the path need different annotations.'),
    questions: [
      q('Which annotation reads the JSON from a request into an object?', ['@RequestBody', '@PathVariable', '@ResponseBody'], '`@PathVariable` takes a value from the address, and `@ResponseBody` is about the answer.'),
      q('Why does the record for a PATCH use `Boolean` instead of `boolean`?', ['It can be null when the field was not sent', 'It takes up less space in the JSON', 'PATCH allows only objects in its body'], 'A `boolean` is always true or false. You could not tell "set it to false" from "not mentioned".'),
      q('An item was deleted. Which answer fits best?', ['204 without a body', '200 with the text "OK"', '404, because it no longer exists'], '204 means that it worked and that there is nothing to send.'),
    ],
  },
  {
    id: 'sb-3', trackId: 'springboot', tier: 'Intermediate', minutes: 10,
    title: 'Check the input, handle the errors',
    summary: 'Describe what is allowed, and send every error in the same format.',
    read: [
      'A request can contain anything: an empty name, minus five bananas or a text with a million letters. Describe what is allowed, and let Spring refuse the rest. And when something goes wrong, every error should leave your server in the same format.',
      { h: 'Rules on the record', p: 'Put annotations such as `@NotBlank`, `@Size` and `@Min` on the fields of the request, and `@Valid` in front of the parameter. Spring checks the rules before it calls your method. For this, you need the starter `spring-boot-starter-validation`.' },
      { h: 'One class for all errors', p: 'A class with `@RestControllerAdvice` catches the exceptions of all controllers. It has one method for each kind of error, which chooses the status and the words. Your controllers stay free of `try` and `catch`.' },
      { h: 'Problem details', p: '`ProblemDetail` is the standard format from RFC 9457. It has a `title`, a `status` and a `detail`, and you can add fields of your own. If you set `spring.mvc.problemdetails.enabled=true`, Spring uses the format for its own errors as well. Your class then needs the `@Order` line. Without it, Spring answers a wrong input first, and your method never runs.' },
    ],
    code: `record NewItem(
    @NotBlank @Size(max = 100) String name,
    @Min(1) @Max(99) int quantity) {}

@RestController
class ItemController {

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @PostMapping("/items")
  Item add(@Valid @RequestBody NewItem input) {
    return service.add(input.name(), input.quantity());
  }
}

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
class ErrorHandler {

  @ExceptionHandler
  ProblemDetail wrongInput(MethodArgumentNotValidException error) {
    var problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    problem.setTitle("Check your input");
    problem.setProperty("fields", error.getFieldErrors().stream()
        .map(FieldError::getField).distinct().toList());
    return problem;
  }
}`,
    notes: [
      ['@NotBlank @Size(max = 100)', 'Not empty, not only spaces, and at most 100 letters.'],
      ['@Valid @RequestBody NewItem input', 'Without `@Valid`, nobody looks at the rules.'],
      ['@RestControllerAdvice', 'Applies to all controllers.'],
      ['@Order(Ordered.HIGHEST_PRECEDENCE)', 'Spring asks this class first, before its own error handler.'],
      ['problem.setProperty("fields"', 'A field of your own. The app can mark the wrong inputs with it.'],
    ],
    keyPoints: ['Rules stand on the record, and `@Valid` switches them on.', 'One class turns all exceptions into answers.', 'Every error has the same format.'],
    mistake: 'Sending the stack trace to the client. It helps attackers, and not users. Write it into your log, and return a short sentence.',
    exercise: fill('Check a new account, and turn "email already taken" into a good answer.', `record NewAccount(
    ⟦@Email⟧ @NotBlank String email,
    ⟦@Size⟧(min = 12, max = 200) String password) {}

@RestController
class AccountController {

  @PostMapping("/accounts")
  void create(⟦@Valid⟧ @RequestBody NewAccount input) { /* ... */ }
}

⟦@RestControllerAdvice⟧
class ErrorHandler {

  ⟦@ExceptionHandler⟧
  ProblemDetail emailTaken(EmailTaken error) {
    var problem = ProblemDetail.⟦forStatus⟧(HttpStatus.⟦CONFLICT⟧);   // 409
    problem.setTitle("There is already an account with this email");
    return problem;
  }
}`, 'The status 409 is called CONFLICT. There is a ready rule for email addresses.'),
    questions: [
      q('You put `@NotBlank` on a field, but empty names still get through. What is probably missing?', ['@Valid in front of the parameter', 'A second @NotBlank', 'A try and catch in the controller'], 'The rules are only a description. `@Valid` tells Spring to check them.'),
      q('Which annotation makes a class handle the exceptions of all controllers?', ['@RestControllerAdvice', '@Transactional', '@EnableAsync'], 'It applies to all controllers, so every error in your API has the same format.'),
      q('Which status code fits input that breaks a rule?', ['400', '500', '200'], 'Codes from 400 mean that the request was at fault, and not the server.'),
    ],
  },
  {
    id: 'sb-4', trackId: 'springboot', tier: 'Intermediate', minutes: 12,
    title: 'Spring Data JPA and transactions',
    summary: 'Connect classes with tables, and save changes together or not at all.',
    read: [
      'Most Spring Boot apps talk to the database through JPA. You describe a table with a class, and a library called Hibernate writes the SQL. Spring Data goes one step further. You write only an interface, and it creates the methods. Your project needs "Spring Data JPA" and "PostgreSQL Driver" from start.spring.io.',
      { h: 'Entities', p: 'A class with `@Entity` belongs to a table, and each object to a row. Hibernate needs a constructor without parameters, and it changes the fields later. That is why an entity is a normal class, and not a record.' },
      { h: 'Queries from names', p: 'Spring Data reads the name `findByListIdAndDoneFalseOrderByName`, and builds the right query. For anything longer, write your own text with `@Query`. A method name that fills a whole line helps nobody.' },
      { h: 'All or nothing', p: '`@Transactional` on a method of the service starts a transaction. If the method ends normally, everything is saved. If it throws a runtime exception, nothing is. While the transaction runs, Hibernate notices your changes. After `item.finish()`, you do not even have to call `save`.' },
      { h: 'Short and read-only', p: 'Use `@Transactional(readOnly = true)` for methods that only read, because Hibernate then has less to do. And keep transactions short. Never call another server in the middle of one, because the database keeps your rows locked while you wait.' },
    ],
    files: [
      {
        name: 'Item.java', lang: 'java',
        code: `@Entity
@Table(name = "items")
class Item {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private long listId;
  private String name;
  private boolean done;

  protected Item() {} // for Hibernate

  Item(long listId, String name, boolean done) {
    this.listId = listId;
    this.name = name;
    this.done = done;
  }

  void finish() {
    this.done = true;
  }

  Long getId() { return id; }
  String getName() { return name; }
  boolean isDone() { return done; }
}`,
        notes: [
          ['@GeneratedValue(strategy = GenerationType.IDENTITY)', 'The database chooses the number.'],
          ['private long listId', 'Belongs to the column `list_id`. Spring translates between the two ways of writing.'],
          ['protected Item() {}', 'Hibernate uses it when it reads a row. Your own code uses the other one.'],
        ],
      },
      {
        name: 'ItemRepository.java', lang: 'java',
        code: `interface ItemRepository extends JpaRepository<Item, Long> {

  List<Item> findByListIdAndDoneFalseOrderByName(long listId);

  long countByListId(long listId);

  @Modifying
  @Query("delete from Item i where i.listId = :listId and i.done = true")
  int deleteFinished(long listId);
}`,
        notes: [
          ['extends JpaRepository<Item, Long>', 'Brings `findById`, `save`, `delete` and more. `Long` is the type of the id.'],
          ['DoneFalseOrderByName', 'Only open items, sorted by name.'],
          ['delete from Item i', 'Here you write the names of the class and its fields, and not those of the table.'],
        ],
      },
      {
        name: 'ItemService.java', lang: 'java',
        code: `@Service
class ItemService {

  private final ItemRepository items;

  ItemService(ItemRepository items) {
    this.items = items;
  }

  @Transactional(readOnly = true)
  public List<Item> openItems(long listId) {
    return items.findByListIdAndDoneFalseOrderByName(listId);
  }

  @Transactional
  public void finish(long id) {
    Item item = items.findById(id).orElseThrow(ItemNotFound::new);
    item.finish(); // saved when the transaction ends
  }
}`,
        notes: [
          ['@Transactional(readOnly = true)', 'Nothing will be changed, so Hibernate does not have to look for changes.'],
          ['orElseThrow(ItemNotFound::new)', 'Leads to a 404, as you saw in the lesson on creating and deleting.'],
          ['item.finish(); // saved', 'Hibernate compares the object with the row, and writes the UPDATE.'],
        ],
      },
    ],
    keyPoints: ['An entity is a row, and a repository finds and saves them.', 'Put `@Transactional` on the methods of the service.', 'Within a transaction, changes to an entity are saved by themselves.'],
    mistake: 'Calling a `@Transactional` method from another method of the same class. The call does not go through Spring, so no transaction starts.',
    exercise: fill('Write an entity and a repository for the members of a list.', `⟦@Entity⟧
@Table(name = "members")
class Member {
  ⟦@Id⟧
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private long listId;
  private String userId;

  protected ⟦Member()⟧ {}
}

interface MemberRepository ⟦extends⟧ JpaRepository<⟦Member⟧, Long> {
  // Is this person a member of this list?
  boolean ⟦existsBy⟧ListIdAndUserId(long listId, String userId);
}

@Service
class MemberService {
  private final MemberRepository members;
  MemberService(MemberRepository members) { this.members = members; }

  @Transactional(⟦readOnly⟧ = true)
  public boolean isMember(long listId, String userId) {
    return members.existsByListIdAndUserId(listId, userId);
  }
}`, 'Names of queries can start with findBy, countBy or existsBy.'),
    questions: [
      q('What happens to a transaction when a runtime exception is thrown?', ['It is rolled back', 'It is committed', 'It is paused'], 'By default Spring rolls back for runtime exceptions and errors.'),
      q('What do you get from extending `JpaRepository`?', ['Ready-made methods such as findById and save', 'A REST endpoint for each of your tables', 'A backup of the data every night'], 'Spring Data writes the implementation for you.'),
      q('Within a transaction, you load an item and call `item.finish()`. What else is needed to save it?', ['Nothing', 'A call of save()', 'An UPDATE with @Query'], 'Hibernate notices the change and writes it when the transaction ends.'),
    ],
  },
  {
    id: 'sb-i2', trackId: 'springboot', tier: 'Intermediate', minutes: 10,
    title: 'Settings, profiles and database changes',
    summary: 'Run the same code on your computer and in production, and keep the tables up to date.',
    read: [
      'Your server runs in at least three places: on your computer, in tests and in production. The code is the same, but the settings differ. And the tables in each database have to keep up with the code.',
      { h: 'One file, several places', p: 'The file `application.yaml` holds the settings. `${DATABASE_URL:...}` takes the value from the environment, and uses the part after the colon if there is none. The settings below `on-profile: prod` count only when the server runs with the profile `prod`. A password never gets such a second value in this file.' },
      { h: 'Settings with a type', p: 'Collect your own settings in a record with `@ConfigurationProperties`. Spring fills it when the server starts. Add `@Validated` and rules such as `@Min(1)`. With a wrong value, the server then refuses to start, and you notice before your users do.' },
      { h: 'Change the tables step by step', p: 'Flyway runs numbered SQL files when the server starts: `V1__create_items.sql`, then `V2__add_quantity.sql`, and so on. It keeps a list of what it has done, so each file runs exactly once in every database. Never change a file that has already run somewhere. Add a new one. On start.spring.io, choose "Flyway Migration".' },
      { h: 'Hibernate checks, Flyway changes', p: 'Hibernate can create tables from your classes. That is handy for a first experiment and dangerous later, because it can only guess what you meant. With `ddl-auto: validate`, it only checks that tables and classes fit together, and stops the server if they do not.' },
    ],
    files: [
      {
        name: 'application.yaml', lang: 'yaml',
        code: `spring:
  datasource:
    url: \${DATABASE_URL:jdbc:postgresql://localhost:5432/shop}
    username: \${DATABASE_USER:shop}
    password: \${DATABASE_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false

shop:
  max-items-per-list: 500

---
spring:
  config:
    activate:
      on-profile: prod
logging:
  level:
    root: warn`,
        notes: [
          ['${DATABASE_PASSWORD}', 'Without a value after a colon. If it is missing, the server does not start.'],
          ['ddl-auto: validate', 'Hibernate compares tables and classes, and changes nothing.'],
          ['open-in-view: false', 'Loads data only in the service. That makes slow queries easier to find.'],
          ['on-profile: prod', 'Everything below counts only with the profile `prod`.'],
        ],
      },
      {
        name: 'V1__create_items.sql', lang: 'sql',
        code: `-- src/main/resources/db/migration/V1__create_items.sql
CREATE TABLE items (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  list_id    bigint NOT NULL,
  name       text NOT NULL,
  done       boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX items_by_list ON items (list_id, created_at);`,
        notes: [
          ['V1__create_items.sql', 'A capital V, the number, two underscores and a short description.'],
          ['CREATE INDEX items_by_list', 'Indexes belong in these files too.'],
        ],
      },
      {
        name: 'ShopSettings.java', lang: 'java',
        code: `@Validated
@ConfigurationProperties("shop")
record ShopSettings(@Min(1) int maxItemsPerList) {}

@SpringBootApplication
@ConfigurationPropertiesScan
public class ShopApplication {
  public static void main(String[] args) {
    SpringApplication.run(ShopApplication.class, args);
  }
}`,
        notes: [
          ['@ConfigurationProperties("shop")', 'Reads everything below `shop:` in the settings.'],
          ['@Min(1) int maxItemsPerList', 'Fits to `max-items-per-list`. Spring translates between the two ways of writing.'],
          ['@ConfigurationPropertiesScan', 'Finds such records, so that you can use them in a constructor.'],
        ],
      },
    ],
    keyPoints: ['The code is the same everywhere, and the environment brings the differences.', 'Check settings when the server starts.', 'Change tables only with new, numbered files.'],
    mistake: 'Correcting a typing error in a migration that has already run in production. Flyway notices that the file has changed, and refuses to start. Write the correction into the next file.',
    exercise: fill('Set up the database for a new project.', `spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop
    password: ⟦\${⟧DATABASE_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: ⟦validate⟧   # check the tables, but do not change them

shop:
  max-items-per-list: 500

---
spring:
  config:
    activate:
      on-⟦profile⟧: prod
logging:
  level:
    root: warn

# Files for Flyway, in db/migration:
#   ⟦V1⟧__create_items.sql
#   V2⟦__⟧add_quantity.sql`, 'A value from the environment starts with a dollar sign and a bracket.', 'yaml'),
    questions: [
      q('Your own setting is called `shop.max-items-per-list`. How do you read it best?', ['From a record with @ConfigurationProperties', 'By opening application.yaml in the service', 'From a constant that you change before each release'], 'Spring fills the record, checks the type and tells you at the start if something is wrong.'),
      q('`V2__add_quantity.sql` has a mistake, and it has already run in production. What do you do?', ['Write a V3 that corrects it', 'Change V2 and start the server again', 'Delete V2 and the list that Flyway keeps'], 'Every file runs only once. A changed V2 would never reach the databases that already have it.'),
      q('Why is `ddl-auto: update` a bad idea in production?', ['Hibernate guesses the change, and nobody checks it', 'It deletes all rows at every start', 'It works only with an in-memory database'], 'It cannot know that a "new" column is an old one with a new name. The data would stay behind in the old column.'),
    ],
  },
  {
    id: 'sb-a1', trackId: 'springboot', tier: 'Advanced', minutes: 12,
    title: 'Test every layer',
    summary: 'Test rules without Spring, the web part without a database, and queries with a real one.',
    read: [
      'Tests tell you within a minute whether a change has broken something. Spring Boot can start the whole application for a test, but that takes a while. So start only what the test needs. For the example with the database, add "Testcontainers" on start.spring.io.',
      { h: 'Rules: plain Java', p: 'Test a service without Spring. Create it with `new`, and pass in simple stand-ins, called mocks. Such a test takes a few milliseconds, so you can have hundreds of them. This is where constructor injection pays off.' },
      { h: 'Web: only the controller', p: '`@WebMvcTest(ItemController.class)` starts the web part only: addresses, JSON, checks of the input and security. `@MockitoBean` puts a stand-in where the service would be. Here you check status codes and JSON, and not the rules.' },
      { h: 'Database: a real one', p: '`@DataJpaTest` starts only the repositories. Testcontainers starts a real PostgreSQL in Docker for the test, and `@ServiceConnection` tells Spring where to find it. A database in memory would start faster. But it is a different database, and it accepts queries that PostgreSQL refuses.' },
      { h: 'A few through everything', p: 'For the most important paths, add a few tests with `@SpringBootTest`, which start the whole application. If they pass, you know that the parts fit together.' },
    ],
    files: [
      {
        name: 'Rules', lang: 'java',
        code: `class ItemServiceTest {

  private final ItemRepository items = mock(ItemRepository.class);
  private final ItemService service = new ItemService(items);

  @Test
  void refusesAnItemWhenTheListIsFull() {
    when(items.countByListId(7)).thenReturn(500L);

    assertThatThrownBy(() -> service.add(7, "Milk"))
        .isInstanceOf(ListIsFull.class);
  }
}`,
        notes: [
          ['mock(ItemRepository.class)', 'A stand-in that does nothing until you tell it what to answer.'],
          ['new ItemService(items)', 'No Spring, so the test runs in milliseconds.'],
          ['assertThatThrownBy(', 'Checks that the call fails, and that it fails for the right reason.'],
        ],
      },
      {
        name: 'Web', lang: 'java',
        code: `@WebMvcTest(ItemController.class)
class ItemControllerTest {

  @Autowired MockMvcTester mvc;
  @MockitoBean ItemService service;

  @Test
  void refusesAnItemWithoutAName() {
    assertThat(mvc.post().uri("/lists/7/items")
        .contentType(MediaType.APPLICATION_JSON)
        .content("""
            { "name": "" }
            """))
        .hasStatus(HttpStatus.BAD_REQUEST);

    verifyNoInteractions(service);
  }
}`,
        notes: [
          ['MockMvcTester mvc', 'Sends requests to the controller without a real network.'],
          ['@MockitoBean ItemService service', 'A stand-in for the service.'],
          ['"""', 'A text over several lines. You can use quotation marks inside it.'],
          ['verifyNoInteractions(service)', 'The wrong item never reached the service.'],
        ],
      },
      {
        name: 'Database', lang: 'java',
        code: `@DataJpaTest
@Testcontainers
class ItemRepositoryTest {

  @Container
  @ServiceConnection
  static PostgreSQLContainer postgres =
      new PostgreSQLContainer("postgres:18");

  @Autowired ItemRepository items;

  @Test
  void findsOnlyOpenItems() {
    items.save(new Item(7, "Milk", true));
    items.save(new Item(7, "Bread", false));

    assertThat(items.findByListIdAndDoneFalseOrderByName(7))
        .extracting(Item::getName)
        .containsExactly("Bread");
  }
}`,
        notes: [
          ['new PostgreSQLContainer("postgres:18")', 'The same version as in production. Docker must be running.'],
          ['@ServiceConnection', 'Passes the address and the password of the container on to Spring.'],
          ['findByListIdAndDoneFalse', 'Spring Data builds the query from this name. The test shows whether it does what you think.'],
        ],
      },
    ],
    keyPoints: ['Most tests need no Spring at all.', 'Start only the part that you want to test.', 'Test queries with the database that you use in production.'],
    mistake: 'Writing `@SpringBootTest` on every test. After a year, the tests take twenty minutes, and people stop running them.',
    exercise: fill('Test that the API shows the items of a list.', `⟦@WebMvcTest⟧(ItemController.class)
class ItemControllerTest {

  @Autowired MockMvcTester mvc;
  ⟦@MockitoBean⟧ ItemService service;

  ⟦@Test⟧
  void showsTheItemsOfAList() {
    ⟦when⟧(service.itemsOf(7)).⟦thenReturn⟧(List.of(new ItemDto(1, "Milk", false)));

    assertThat(mvc.⟦get()⟧.uri("/lists/7/items"))
        .⟦hasStatusOk()⟧
        .bodyJson()
        .extractingPath("$.items[0].name")
        .isEqualTo("⟦Milk⟧");
  }
}`, 'First say what the stand-in answers. Then send the request, and check the result.'),
    questions: [
      q('You want to test the rule "at most 500 items per list". Which test is best?', ['A plain test that creates the service with new', 'A test with @SpringBootTest', 'A test with a real browser'], 'The rule needs neither the web nor a database. A plain test is the fastest, and the easiest to read.'),
      q('Why test a query with PostgreSQL in a container, and not with a database in memory?', ['The two can treat the same query differently', 'A database in memory cannot store rows', 'Spring works only with containers'], 'A test should fail when production would fail. That works only with the same database.'),
      q('What does `@MockitoBean` do?', ['It replaces an object in Spring with a stand-in', 'It creates test data in the database', 'It makes the test run twice'], 'The controller gets the stand-in, and you decide what it answers.'),
    ],
  },
  {
    id: 'sb-5', trackId: 'springboot', tier: 'Advanced', minutes: 10,
    title: 'Fixing the N+1 query problem',
    summary: 'Find out why one page sends 51 queries, and turn them into one.',
    read: [
      'A page shows 50 lists with their items. It is fast on your computer, and slow in production. In the log, you find 51 queries: one for the lists, and then one for the items of each list. This is the N+1 problem. It is a very common reason for slow pages with JPA.',
      { h: 'Where it comes from', p: 'Hibernate loads the items of a list only when you touch them. This is called lazy loading, and it is a good default. But in a loop over 50 lists, you touch them 50 times.' },
      { h: 'Load them together', p: 'Say in the query that you need the items as well: with `join fetch` in the text, or with `@EntityGraph` on the method. The database then sends everything in a single answer.' },
      { h: 'Often you need less', p: 'Perhaps the page shows only the name of each list and a number. Then ask for exactly that. A small interface with two methods is enough, and Spring Data fills it. This is the fastest way of all.' },
      { h: 'Notice it early', p: 'While you develop, show the SQL in the log with `logging.level.org.hibernate.SQL=debug`. If a page writes a long row of nearly equal queries, you have found one.' },
    ],
    code: `interface ShoppingListRepository extends JpaRepository<ShoppingList, Long> {

  // 1 query now, and 1 more for the items of each list later
  List<ShoppingList> findByOwnerId(String ownerId);

  // 1 query for everything
  @EntityGraph(attributePaths = "items")
  List<ShoppingList> findWithItemsByOwnerId(String ownerId);

  // 1 small query, when a name and a number are enough
  @Query("""
      select l.name as name, count(i) as openItems
      from ShoppingList l left join l.items i on i.done = false
      where l.ownerId = :ownerId
      group by l.id, l.name
      """)
  List<Summary> summariesOf(String ownerId);

  interface Summary {
    String getName();
    long getOpenItems();
  }
}`,
    notes: [
      ['@EntityGraph(attributePaths = "items")', 'Loads the items of all lists together with them.'],
      ['findWithItemsByOwnerId', 'Spring ignores the words between `find` and `By`. They are only for people.'],
      ['left join l.items i on i.done = false', 'Keeps lists without open items. For them, the count is 0.'],
      ['interface Summary', 'Spring Data creates the objects. The names have to match the ones after `as`.'],
    ],
    keyPoints: ['A loop over lazy relations sends one query per round.', 'Load what you need in one query.', 'If a few values are enough, ask only for them.'],
    mistake: 'Switching every relation to `FetchType.EAGER`. Now each query brings along half of the database, also where nobody needs it. Decide it for each query.',
    exercise: fill('Load orders with their lines in one query, in two different ways.', `interface OrderRepository extends JpaRepository<Order, Long> {

  // With an annotation
  ⟦@EntityGraph⟧(attributePaths = "⟦lines⟧")
  List<Order> findWithLinesByCustomerId(long customerId);

  // With your own text
  ⟦@Query⟧("""
      select o from Order o
      left join ⟦fetch⟧ o.⟦lines⟧
      where o.customerId = :customerId
      """)
  List<Order> loadWithLines(long customerId);
}`, 'In a query, one extra word after the join loads the relation at once.'),
    questions: [
      q('You load 50 orders, and then the lines of each one lazily. How many queries run?', ['51', '50', '1'], 'One query for the orders, and one more for each of the 50.'),
      q('Which words in a JPQL query load a relation at once?', ['join fetch', 'order by', 'group by'], '`@EntityGraph` gives you the same result without writing the query.'),
      q('The page needs only the name of each list and the number of open items. What is best?', ['A query that returns exactly these two values', 'All lists with all items, counted in Java', 'One query for each list'], 'The database counts much faster than your code, and far less data travels.'),
    ],
  },
  {
    id: 'sb-a2', trackId: 'springboot', tier: 'Advanced', minutes: 11,
    title: 'Call another service',
    summary: 'Ask a second server for data, and stay calm when it is slow or down.',
    read: [
      'Your server is rarely alone. It asks another one for prices, for a route or for a payment. One day that server will be slow, and on another day it will be down. Decide now what happens then.',
      { h: 'Describe the other API', p: 'Write an interface with one method for each address, and Spring writes the code behind it. The interface reads like a list of what the other server can do. In a test, you replace it with a stand-in. The starter for this is `spring-boot-starter-restclient`.' },
      { h: 'Always set a time limit', p: 'Without a limit, a slow server makes your server slow as well. Every waiting request holds memory and a connection, until nothing works any more. Allow a short time to connect and a little more to answer. Two seconds is a long time for somebody who looks at a phone.' },
      { h: 'Try again, but with care', p: 'Many problems pass within a second. `@Retryable` calls the method again after a pause that grows each time. Do this only for calls that are safe to repeat, and only for problems that can pass. A 400 stays a 400, however often you ask.' },
      { h: 'Live without the answer', p: 'What does the user still get when the other server is down? A list without prices is better than an error page. Catch the exception where you can still do something useful, and write it into the log.' },
    ],
    files: [
      {
        name: 'PriceClient.java', lang: 'java',
        code: `// Spring writes the code behind this interface
@HttpExchange("/prices")
interface PriceClient {

  record Price(String product, int cents) {}

  @GetExchange("/{product}")
  Price priceOf(@PathVariable String product);
}

@Configuration
@ImportHttpServices(group = "prices", types = PriceClient.class)
@EnableResilientMethods
class PriceConfig {}`,
        notes: [
          ['@GetExchange("/{product}")', 'Sends `GET /prices/milk`, and turns the JSON into a `Price`.'],
          ['group = "prices"', 'The name that connects this client with its settings.'],
          ['@EnableResilientMethods', 'Switches on `@Retryable`.'],
        ],
      },
      {
        name: 'PriceService.java', lang: 'java',
        code: `@Service
class PriceService {

  private final PriceClient client;

  PriceService(PriceClient client) {
    this.client = client;
  }

  // One attempt and at most two more, after about 200 and 400 milliseconds
  @Retryable(
      includes = {
        ResourceAccessException.class, HttpServerErrorException.class
      },
      maxRetries = 2, delay = 200, multiplier = 2, jitter = 50)
  public Price priceOf(String product) {
    return client.priceOf(product);
  }
}

@Service
class OfferService {

  private static final Logger log =
      LoggerFactory.getLogger(OfferService.class);
  private final PriceService prices;

  OfferService(PriceService prices) {
    this.prices = prices;
  }

  // No price is better than no answer
  Optional<Price> offerFor(String product) {
    try {
      return Optional.of(prices.priceOf(product));
    } catch (RestClientException e) {
      log.warn("No price for {}", product, e);
      return Optional.empty();
    }
  }
}`,
        notes: [
          ['ResourceAccessException.class', 'No connection, or no answer in time.'],
          ['HttpServerErrorException.class', 'The other server answered with a code from 500.'],
          ['jitter = 50', 'A little chance in the pause, so that a hundred servers do not all try again at the same moment.'],
          ['return Optional.empty()', 'The caller shows the item without a price.'],
        ],
      },
      {
        name: 'application.yaml', lang: 'yaml',
        code: `spring:
  http:
    serviceclient:
      prices:
        base-url: "http://prices.internal:3000"
        connect-timeout: 500ms
        read-timeout: 2s`,
        notes: [
          ['prices:', 'The group from `@ImportHttpServices`.'],
          ['connect-timeout: 500ms', 'A server that is up accepts a connection within milliseconds.'],
          ['read-timeout: 2s', 'After that, the call fails with an exception that you can handle.'],
        ],
      },
    ],
    insight: 'Look at the whole time, and not only at one attempt. Three attempts of two seconds and the pauses between them add up to more than six seconds. For a screen that somebody is waiting for, choose shorter limits or fewer attempts.',
    keyPoints: ['Every call to another server needs a time limit.', 'Repeat only what is safe to repeat.', 'Decide what the user sees when the other server is down.'],
    mistake: 'Trying again on every level. The app tries three times, your server three times and the database driver three times. One tap then becomes 27 attempts, exactly when the system is already in trouble.',
    exercise: fill('Write a client for a service that suggests products.', `⟦@HttpExchange⟧("/suggestions")
⟦interface⟧ SuggestionClient {

  ⟦@GetExchange⟧("/{listId}")
  List<String> forList(⟦@PathVariable⟧ long listId);
}

@Service
class SuggestionService {

  private final SuggestionClient client;

  SuggestionService(SuggestionClient client) { this.client = client; }

  ⟦@Retryable⟧(includes = ResourceAccessException.class, ⟦maxRetries⟧ = 2, delay = 200)
  public List<String> forList(long listId) {
    return client.forList(listId);
  }
}`, 'You only describe the other API. The code behind it comes from Spring.'),
    questions: [
      q('The other server needs 30 seconds for every answer, and you have no time limit. What happens?', ['Waiting requests pile up until your server is slow as well', 'Spring stops the call after one second', 'Only the requests that need a price are affected'], 'Each waiting request holds memory and connections. That is how a problem in one system spreads to the next.'),
      q('Which of these calls should you not simply repeat?', ['Charging a credit card', 'Reading a price', 'Looking up an address'], 'The first call may have worked, and only its answer got lost. Repeat it only with a key that lets the other side recognise it.'),
      q('The other server answers with 400. What does another attempt bring?', ['The same answer, because the request itself is wrong', 'Probably a good answer after a short pause', 'A different server that may know more'], 'Repeat only problems that can pass, such as a timeout or a 503.'),
    ],
  },
  {
    id: 'sb-6', trackId: 'springboot', tier: 'Advanced', minutes: 9, lang: 'java',
    title: 'Virtual threads for many requests',
    summary: 'Let thousands of requests wait at the same time, with one line in the settings.',
    read: [
      'Every request needs a thread. Normal threads are expensive, so a server has about 200 of them. If all 200 are waiting for a database, request number 201 has to wait as well, although the processor has nothing to do. Virtual threads solve this. They are so cheap that every request simply gets its own.',
      { h: 'What happens inside', p: 'When a virtual thread has to wait, Java puts it aside and uses the real thread for somebody else. When the answer arrives, it goes on. Your code stays simple: one line after the other, without callbacks.' },
      { h: 'What does not get faster', p: 'Calculations take as long as before. And your database still accepts only a few connections at a time. Now 5,000 requests can wait for 10 connections, so the connection pool becomes the new limit.' },
      { h: 'Protect the weak ones', p: 'The old limit of 200 threads also protected other systems. Without it, you can flood a small server with requests. `@ConcurrencyLimit` sets a new limit, exactly where you need one.' },
    ],
    insight: 'Virtual threads exist since Java 21. Before Java 24, a slow call inside a `synchronized` block could still hold on to a real thread. That is solved now, and one more reason for Java 25.',
    code: `// In application.yaml: spring.threads.virtual.enabled: true

@Service
class RouteService {

  private final RouteClient client;

  RouteService(RouteClient client) {
    this.client = client;
  }

  // The route server is small. Ask it at most 20 times at the same moment.
  @ConcurrencyLimit(20)
  public Route find(String from, String to) {
    return client.find(from, to);
  }
}

@Configuration
@EnableResilientMethods
class ResilienceConfig {}`,
    notes: [
      ['spring.threads.virtual.enabled: true', 'From now on, each request runs on its own virtual thread.'],
      ['@ConcurrencyLimit(20)', 'Number 21 waits until one of the others has finished.'],
      ['return client.find(from, to)', 'A normal call that waits. That is fine now, because waiting costs almost nothing.'],
      ['@EnableResilientMethods', 'Switches on `@ConcurrencyLimit` and `@Retryable`.'],
    ],
    keyPoints: ['Virtual threads make waiting cheap.', 'They do not make calculations faster.', 'Set limits where a slower system stands behind you.'],
    mistake: 'Expecting a slow query to become fast. It is as slow as before. Only the other requests no longer have to wait for a free thread.',
    exercise: fill('Switch on virtual threads, and protect a small PDF server.', `// application.yaml
//   spring:
//     threads:
//       ⟦virtual⟧:
//         ⟦enabled⟧: true

⟦@Service⟧
class PdfService {

  private final PdfClient client;

  PdfService(PdfClient client) { this.client = client; }

  // At most 5 at the same time
  ⟦@ConcurrencyLimit⟧(⟦5⟧)
  ⟦public⟧ byte[] create(String html) {
    return client.create(html);
  }
}

@Configuration
⟦@EnableResilientMethods⟧
class ResilienceConfig {}`, 'The same annotation that switches on @Retryable also switches on the limit.'),
    questions: [
      q('Which kind of work gains most from virtual threads?', ['Many requests that wait for a database or network', 'One long calculation that uses the whole processor', 'Drawing large images on the server'], 'They make waiting cheap. They do not make the processor faster.'),
      q('You switch on virtual threads, and 2,000 requests arrive at once. What can become the new limit?', ['The connections to the database', 'The number of threads', 'The length of the addresses'], 'The pool often has only 10 connections. The other requests wait for one of them.'),
      q('What does `@ConcurrencyLimit(20)` protect?', ['The system that the method calls', 'The password of the user', 'The memory of the phone'], 'A small server behind you should not get thousands of requests at once, only because your threads are cheap now.'),
    ],
  },
  {
    id: 'sb-a3', trackId: 'springboot', tier: 'Advanced', minutes: 11,
    title: 'Events and work in the background',
    summary: 'Let other parts react when something has happened, without making people wait.',
    read: [
      'Somebody adds an item, and the other members of the list should get a message. Should the service for items know about messages, statistics and emails? It would grow with every new idea. With events, it only says what has happened, and others react to it.',
      { h: 'Publish and listen', p: 'An event is a small record, such as `ItemAdded`. The service publishes it, and does not know who is listening. To add a new reaction, you write a new listener. The service stays as it is.' },
      { h: 'Only after it is really saved', p: 'A normal `@EventListener` runs at once, inside the same transaction. If the transaction fails a moment later, the message has already gone out for an item that does not exist. A `@TransactionalEventListener` waits until the data is saved.' },
      { h: 'In the background', p: 'With `@Async`, the listener runs in another thread, and the person with the phone does not have to wait for it. Switch it on once with `@EnableAsync`.' },
      { h: 'When the server stops', p: 'Such events exist only in memory. If the server stops between saving and sending, the message is lost. For a message that must not get lost, save the event in a table in the same transaction, and send it from there. Spring Modulith can do this for you.' },
      { h: 'By the clock', p: '`@Scheduled(cron = "0 0 3 * * *")` runs a method every night at three. If you have several servers, each of them runs it. Use a lock in the database, for example with the library ShedLock, so that only one of them does the work.' },
    ],
    code: `record ItemAdded(long listId, String name) {}

@Service
class ItemService {

  private final ItemRepository items;
  private final ApplicationEventPublisher events;

  ItemService(ItemRepository items, ApplicationEventPublisher events) {
    this.items = items;
    this.events = events;
  }

  @Transactional
  public Item add(long listId, String name) {
    Item item = items.save(new Item(listId, name, false));
    events.publishEvent(new ItemAdded(listId, name));
    return item;
  }
}

@Component
class TellMembers {

  private final PushSender push;

  TellMembers(PushSender push) {
    this.push = push;
  }

  @Async
  @TransactionalEventListener
  public void on(ItemAdded event) {
    push.toMembersOf(event.listId(), event.name() + " is on the list");
  }
}

@Configuration
@EnableAsync
class BackgroundConfig {}`,
    notes: [
      ['record ItemAdded(', 'Name an event after what has already happened.'],
      ['events.publishEvent(', 'Tells everybody who listens. The service does not know who that is.'],
      ['@TransactionalEventListener', 'Runs only after the item is safely in the database.'],
      ['@Async', 'Runs in another thread, so the answer to the app does not wait.'],
    ],
    keyPoints: ['The service says what has happened, and others react.', 'React after the data is saved, and not before.', 'Events in memory can get lost when the server stops.'],
    mistake: 'Sending the push message in the middle of the transaction. The database keeps the row locked while you wait for a server on the internet. And if saving fails in the end, the message was wrong.',
    exercise: fill('Send a welcome email after a new account has been saved.', `record AccountCreated(String email) {}

@Service
class AccountService {

  private final AccountRepository accounts;
  private final ApplicationEventPublisher events;

  AccountService(AccountRepository accounts, ApplicationEventPublisher events) {
    this.accounts = accounts;
    this.events = events;
  }

  ⟦@Transactional⟧
  public void create(String email) {
    accounts.save(new Account(email));
    events.⟦publishEvent⟧(⟦new⟧ AccountCreated(email));
  }
}

⟦@Component⟧
class SendWelcome {

  private final Mailer mailer;

  SendWelcome(Mailer mailer) { this.mailer = mailer; }

  ⟦@Async⟧                       // in another thread
  ⟦@TransactionalEventListener⟧  // after the account is saved
  public void on(AccountCreated event) {
    mailer.welcome(event.⟦email()⟧);
  }
}`, 'The comments on the right say what the two annotations do.'),
    questions: [
      q('Why `@TransactionalEventListener`, and not `@EventListener`?', ['It waits until the data is really saved', 'It is the only one that works with records', 'It repeats the listener when it fails'], 'If the transaction is rolled back, nobody gets a message about something that does not exist.'),
      q('You want to count added items for statistics. What do you change in `ItemService`?', ['Nothing, you write a new listener', 'You add a call to the statistics', 'You publish the event twice'], 'That is the advantage of events: new reactions do not touch the old code.'),
      q('The server is restarted right after an item was saved. What happens to a listener with `@Async` that has not run yet?', ['It never runs, because the event was only in memory', 'It runs after the restart', 'The item is removed again'], 'If that is not acceptable, save the event in a table together with the item.'),
    ],
  },
  {
    id: 'sb-7', trackId: 'springboot', tier: 'Pro', minutes: 12,
    title: 'Sign-in with tokens',
    summary: 'Let Spring Security check the token of every request.',
    read: [
      'Your API has to know who is asking. Spring Security stands in front of all controllers and checks every request. Apps and other servers send a token in the header `Authorization`. The service where the person has signed in has created and signed it.',
      { h: 'Where the keys come from', p: 'Add the starter `spring-boot-starter-security-oauth2-resource-server`, and set the address of the sign-in service as `issuer-uri`. Spring finds the public keys there. With them, it checks the signature, the issuer and the expiry of each token. With `audiences`, you also make sure that the token was made for your API, and not for another one.' },
      { h: 'No memory between requests', p: 'With `STATELESS`, the server stores no session. Every request brings everything that is needed to check it. So any of your servers can answer the next request, and a restart signs nobody out.' },
      { h: 'Why csrf is switched off', p: 'The protection against CSRF is made for cookies, because a browser sends them by itself, even when another website starts the request. An app puts its token into the header on purpose. If your website signs people in with cookies, leave this protection on.' },
      { h: 'Closed by default', p: 'List the few addresses that everybody may open, and end with `anyRequest().authenticated()`. A new address is then closed until you decide otherwise.' },
    ],
    code: `// In application.yaml, below spring.security.oauth2.resourceserver.jwt:
//   issuer-uri: https://login.example.com
//   audiences: shopping-api

@Configuration
class SecurityConfig {

  @Bean
  SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable())
        .sessionManagement(session -> session
            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(rules -> rules
            .requestMatchers("/livez", "/readyz").permitAll()
            .requestMatchers("/admin/**").hasAuthority("SCOPE_admin")
            .anyRequest().authenticated())
        .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))
        .build();
  }
}`,
    notes: [
      ['csrf.disable()', 'Fine here, because the sign-in does not use browser cookies.'],
      ['SessionCreationPolicy.STATELESS', 'The server stores no session.'],
      ['requestMatchers("/livez", "/readyz")', 'Your hosting platform asks here how the server is doing, and it has no token. You add these addresses in the lesson on health and metrics.'],
      ['.hasAuthority("SCOPE_admin")', 'The permission `admin` has to be in the token. Spring puts `SCOPE_` in front of it.'],
      ['.anyRequest().authenticated()', 'Everything that is not listed above needs a valid token.'],
    ],
    keyPoints: ['Spring checks the signature, the issuer and the expiry for you.', 'Without a session, any server can answer.', 'Open a few addresses, and keep the rest closed.'],
    mistake: 'Keeping tokens valid for months. A stolen token then works for months. Use a few minutes, together with refresh tokens.',
    challenge: 'Write three tests for one address: without a token, with a token that is not allowed, and with the right one. You should get 401, 403 and 200.',
    exercise: fill('Protect an API. Everybody may read the opening hours, only people who have signed in may do the rest.', `@Bean
SecurityFilterChain apiSecurity(⟦HttpSecurity⟧ http) throws Exception {
  return http
      .csrf(csrf -> csrf.⟦disable()⟧)
      .sessionManagement(session -> session
          .sessionCreationPolicy(SessionCreationPolicy.⟦STATELESS⟧))
      .authorizeHttpRequests(rules -> rules
          .⟦requestMatchers⟧("/opening-hours").⟦permitAll()⟧
          .⟦anyRequest()⟧.⟦authenticated()⟧)
      .oauth2ResourceServer(server -> server.⟦jwt⟧(Customizer.withDefaults()))
      .build();
}`, 'First the exception, and then the rule for everything else.'),
    questions: [
      q('Why can an API without sessions run on many servers easily?', ['Each request carries all it needs to be checked', 'All servers keep the sessions in shared memory', 'Requests are only checked by the first server'], 'No server has to remember who you are.'),
      q('What must an API check in a token?', ['Its signature, issuer and expiry', 'Only that it is there', 'Its length'], 'Anyone can write a token, but only the issuer can sign it.'),
      q('A request has a valid token, but not the permission for `/admin`. What does the client get?', ['403', '401', '404'], '401 would mean that the server does not know who is asking. Here it knows, and says no.'),
    ],
  },
  {
    id: 'sb-p1', trackId: 'springboot', tier: 'Pro', minutes: 11,
    title: 'Who may do what',
    summary: 'Check on every request whether this person may see or change exactly this data.',
    read: [
      'In the last lesson, the server learned who is asking. That is only the first half. Tom has signed in correctly. May he read list 7? The most common serious mistake in APIs is to forget this second question.',
      { h: 'The number in the address', p: 'Mia opens `/lists/7`. Tom changes the 7 in his own request to other numbers, one after the other. If the server checks only that he is signed in, he can read every list. Hiding a button in the app does not help, because he does not use your app for this.' },
      { h: 'Two kinds of rules', p: 'Some rules depend on the role: only administrators may see the statistics. The role is in the token, so `hasAuthority(...)` is enough. Others depend on the data: only members may see a list. For these, you have to look into the database.' },
      { h: 'Rules next to the method', p: '`@PreAuthorize` checks a rule before the method runs. The rule can call one of your own classes: `@lists.isMember(#listId, authentication.name)`. Here `@lists` is the name of the class in Spring, and `#listId` is the parameter of the method. If the answer is no, the client gets a 403.' },
      { h: 'Close everything by default', p: 'In the security settings, end the list of rules with `anyRequest().authenticated()`, or even with `denyAll()`. If somebody forgets a rule for a new address, it is then closed, and not open.' },
    ],
    insight: 'A 403 tells Tom that list 7 exists. If even that is a secret, answer with 404 instead, as if the list did not exist.',
    code: `@Component("lists")
class ListAccess {

  private final MemberRepository members;

  ListAccess(MemberRepository members) {
    this.members = members;
  }

  public boolean isMember(long listId, String userId) {
    return members.existsByListIdAndUserId(listId, userId);
  }
}

@RestController
@RequestMapping("/lists/{listId}")
class ListController {

  private final ListService service;

  ListController(ListService service) {
    this.service = service;
  }

  @GetMapping
  @PreAuthorize("@lists.isMember(#listId, authentication.name)")
  ShoppingList show(@PathVariable long listId) {
    return service.find(listId);
  }

  @DeleteMapping
  @PreAuthorize("hasAuthority('SCOPE_admin')")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long listId) {
    service.delete(listId);
  }
}

@Configuration
@EnableMethodSecurity
class MethodSecurityConfig {}`,
    notes: [
      ['@Component("lists")', 'The name under which the rules find this class.'],
      ['@PreAuthorize("@lists.isMember(#listId, authentication.name)")', 'Asks the database whether this person belongs to this list.'],
      ["hasAuthority('SCOPE_admin')", 'Reads the permission from the token. Spring adds `SCOPE_` in front of each scope.'],
      ['@EnableMethodSecurity', 'Without this line, all `@PreAuthorize` rules are ignored.'],
    ],
    keyPoints: ['"Who is it?" and "may they?" are two questions.', 'Check the data, not only the role.', 'What nobody has allowed should be closed.'],
    mistake: 'Testing only with your own account. Sign in as a second person, and try to open, change and delete what belongs to the first one. Then turn this into an automatic test.',
    exercise: fill('Only members may add items, and only the owner may delete the list.', `@Component("⟦lists⟧")
class ListAccess {
  public boolean isMember(long listId, String userId) { /* ... */ }
  public boolean isOwner(long listId, String userId) { /* ... */ }
}

@RestController
class ListController {

  @PostMapping("/lists/{listId}/items")
  ⟦@PreAuthorize⟧("@lists.⟦isMember⟧(⟦#listId⟧, authentication.name)")
  ItemDto add(@PathVariable long listId, @RequestBody NewItem input) { /* ... */ }

  @DeleteMapping("/lists/{listId}")
  @PreAuthorize("⟦@lists⟧.isOwner(#listId, authentication.⟦name⟧)")
  void delete(@PathVariable long listId) { /* ... */ }
}

@Configuration
⟦@EnableMethodSecurity⟧
class MethodSecurityConfig {}`, 'A parameter of the method starts with #, and a class in Spring starts with @.'),
    questions: [
      q('Tom is signed in. He changes the number in `/lists/7` and reads the list of a stranger. What is missing?', ['A check whether Tom belongs to this list', 'A longer password for Tom', 'HTTPS between the app and the server'], 'He proved who he is, and the server never asked whether he may see this data.'),
      q('The app hides the "Delete" button for people who are not the owner. Is that enough?', ['No, the server has to check it on every request', 'Yes, because nobody can press the button', 'Yes, if the app comes from the App Store'], 'Anybody can send the request without your app. Hiding the button is kind, but it is not protection.'),
      q('You added `@PreAuthorize`, but everybody can still call the method. What do you check first?', ['Whether @EnableMethodSecurity is there', 'Whether the database is reachable', 'Whether the token has expired'], 'Without it, Spring silently ignores the rules. A test with a second account would have noticed it.'),
    ],
  },
  {
    id: 'sb-8', trackId: 'springboot', tier: 'Pro', minutes: 11, lang: 'yaml',
    title: 'Health, metrics and graceful shutdown',
    summary: 'Let your app say how it is doing, and stop without cutting anybody off.',
    read: [
      'In production, nobody sits in front of your server. So it has to tell others how it is doing, and it has to stop politely. Spring Boot Actuator adds a few addresses for this, and the rest is a matter of settings.',
      { h: 'Alive and ready', p: 'The platform asks two questions. Liveness: does the app still work, or does it need a restart? Readiness: may it get requests now? Do not mix them. If the database is down, a restart does not help, so the app still counts as alive. But it is not ready. For readiness, Spring Boot looks only at the app itself, until you add `db` as in the example.' },
      { h: 'Numbers over time', p: 'Actuator counts requests, errors, memory and connections. If you add the library `micrometer-registry-prometheus`, they appear at `/actuator/prometheus`. The tool Prometheus collects them there, and Grafana draws the graphs.' },
      { h: 'Stop politely', p: 'When the platform sends `SIGTERM`, Spring Boot takes no new requests and lets the running ones finish. Since version 3.4, this is on by default. You only choose how long it may take. In older projects, you will see `server.shutdown=graceful`.' },
      { h: 'Not for everybody', p: 'Some of these addresses show settings or the content of the memory. Open only what you need, on a port of its own that cannot be reached from the internet. The rules from the lesson on tokens count there too. Allow `/actuator/prometheus` in them, or your monitoring gets a 401.' },
    ],
    code: `# application.yaml
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s

management:
  server:
    port: 9090
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  endpoint:
    health:
      probes:
        add-additional-paths: true
      group:
        readiness:
          include: readinessState,db

# On the normal port, the platform asks:
#   /livez    restart me?
#   /readyz   send me requests?`,
    notes: [
      ['timeout-per-shutdown-phase: 20s', 'Running requests get at most 20 seconds to finish.'],
      ['port: 9090', 'A second port, only for your monitoring.'],
      ['include: health,info,prometheus', 'Only these addresses are open.'],
      ['add-additional-paths: true', 'Puts the two questions on the normal port. There, an answer also proves that your app can still take requests.'],
      ['include: readinessState,db', 'Without the database, the app is alive, but not ready. Leave `db` out if your app can still do something useful without it.'],
    ],
    insight: 'Choose a time that is longer than your slowest normal request, and shorter than the time that the platform allows. Kubernetes waits for 30 seconds by default.',
    keyPoints: ['"Alive" and "ready" are two different questions.', 'A graceful shutdown lets running requests finish.', 'Show health and metrics only inside your own network.'],
    mistake: 'Checking the database in the liveness probe. When the database is down, the platform restarts every healthy server, again and again.',
    challenge: 'Start your app, call an address that takes five seconds, and stop the app with Ctrl and C in the meantime. Does the answer still arrive?',
    exercise: fill('Prepare an app for the platform.', `spring:
  ⟦lifecycle⟧:
    timeout-per-shutdown-phase: 20s   # let running requests finish

⟦management⟧:
  server:
    ⟦port⟧: 9090
  endpoints:
    web:
      ⟦exposure⟧:
        include: ⟦health⟧,prometheus
  endpoint:
    health:
      probes:
        add-additional-paths: true
      ⟦group⟧:
        ⟦readiness⟧:
          include: readinessState,⟦db⟧   # not ready without the database

# On the normal port, the platform asks:
#   /⟦livez⟧    restart me?
#   /⟦readyz⟧   send me requests?`, 'The two questions are "alive?" and "ready?".', 'yaml'),
    questions: [
      q('What does a graceful shutdown prevent during a release?', ['Running requests that are cut off in the middle', 'Mistakes in the new version of the code', 'Changes to the database'], 'The server stops accepting new requests, finishes the running ones and only then stops.'),
      q('What is a readiness probe for?', ['It tells the platform whether to send requests', 'It restarts the database when it is slow', 'It measures how much of the code is tested'], 'An app can be alive but not yet ready to serve requests.'),
      q('Should all Actuator addresses be public?', ['No, open only what you need', 'Yes, they are harmless', 'Yes, if the app is small'], 'Some of them reveal settings and the content of the memory.'),
    ],
  },
  {
    id: 'sb-p2', trackId: 'springboot', tier: 'Pro', minutes: 11,
    title: 'Keep a growing app in modules',
    summary: 'Give a large application clear borders, before you think about many small services.',
    read: [
      'A growing application often ends in one of two ways. Either everything uses everything, and each change breaks something far away. Or there are twenty small services that nobody can start on a laptop. There is a good way in between: one application, made of clear modules.',
      { h: 'Packages by topic', p: 'Do not sort by kind, with one package for all controllers and another for all services. Sort by topic: `lists`, `users`, `notifications`. Each package below the main class is a module, and holds everything for its topic.' },
      { h: 'A small public side', p: 'Other modules may use only the classes directly in the package of a module. What is in a package below it, such as `lists.internal`, is private. The smaller the public side is, the more you can change inside without asking anybody.' },
      { h: 'A test guards the borders', p: 'Add "Spring Modulith" on start.spring.io. It reads your packages, and its test fails when a module uses the inside of another one, or when two modules depend on each other in a circle. The rule then no longer lives only in a document that nobody reads.' },
      { h: 'When to split', p: 'Turn a module into a service of its own only for a good reason: another team looks after it, it needs ten times as many servers, or it must keep running when the rest is down. Every split turns a method call into a call over the network, which can be slow and can fail. With clear modules, you can do it later.' },
    ],
    files: [
      {
        name: 'Packages', lang: 'text',
        code: `com.example.shop
  ShopApplication

  lists                    a module
    ListService            public, other modules may use it
    ItemAdded              public, an event for others
    ListController
    internal               private
      ListRepository
      ListEntity

  users                    a module
    UserService            public

  notifications            a module
    TellMembers            listens for ItemAdded`,
        notes: [
          ['ItemAdded              public', '`lists` does not know `notifications`. It only publishes an event.'],
          ['internal               private', 'If another module uses something from here, the test fails.'],
        ],
      },
      {
        name: 'ModulesTest.java', lang: 'java',
        code: `class ModulesTest {

  private final ApplicationModules modules =
      ApplicationModules.of(ShopApplication.class);

  @Test
  void modulesKeepTheirBorders() {
    modules.verify();
  }

  @Test
  void drawsAMapOfTheModules() {
    new Documenter(modules).writeDocumentation();
  }
}`,
        notes: [
          ['ApplicationModules.of(ShopApplication.class)', 'Every package directly below the main class is a module.'],
          ['modules.verify()', "Fails with a clear message, such as: Module 'users' depends on non-exposed type ListRepository within module 'lists'."],
          ['writeDocumentation()', 'Draws diagrams from the real code, so they are never out of date.'],
        ],
      },
      {
        name: 'package-info.java', lang: 'java',
        code: `// In the package "notifications". It may use "lists", and nothing else.
@ApplicationModule(allowedDependencies = "lists")
package com.example.shop.notifications;

import org.springframework.modulith.ApplicationModule;`,
        notes: [
          ['allowedDependencies = "lists"', 'Optional. It makes the plan part of the code.'],
        ],
      },
    ],
    keyPoints: ['Sort code by topic, and not by kind.', 'Keep the public side of a module small.', 'Start with one application, and split for a reason.'],
    mistake: 'Splitting into services to get order. Without clear borders inside, you get the same disorder, now spread over a network.',
    exercise: fill('Write the test that guards the borders, and say what `payments` may use.', `class ModulesTest {

  private final ⟦ApplicationModules⟧ modules = ApplicationModules.⟦of⟧(ShopApplication.⟦class⟧);

  ⟦@Test⟧
  void modulesKeepTheirBorders() {
    modules.⟦verify()⟧;
  }
}

// package-info.java: payments may use only the module "users"
@ApplicationModule(⟦allowedDependencies⟧ = "⟦users⟧")
⟦package⟧ com.example.shop.payments;`, 'The test reads the modules from the main class, and then verifies them.'),
    questions: [
      q('Which structure keeps things together that change together?', ['One package for each topic, such as lists and users', 'One package for controllers and one for services', 'One package for all classes'], 'A new feature for lists then touches one package, and not five.'),
      q('`users` needs something that happens in `lists`, and `lists` already uses `users`. How do you avoid a circle?', ['lists publishes an event, and users listens to it', 'Both modules use the internal classes of the other', 'You copy the code into both modules'], 'With an event, `lists` does not need to know who reacts. The dependency points in one direction only.'),
      q('What is a good reason for a service of its own?', ['It needs far more servers than the rest', 'The project has more than ten classes', 'Small services are always more modern'], 'Every split costs something: another release, another network call and another thing that can fail. It needs a reason.'),
    ],
  },
  {
    id: 'sb-p3', trackId: 'springboot', tier: 'Pro', minutes: 11, lang: 'dockerfile',
    title: 'Ship a small, fast container',
    summary: 'Pack a Spring Boot app so that it starts quickly and uses only the memory it needs.',
    read: [
      'A Spring Boot app is one large jar file with your code and all libraries. It runs anywhere with Java. In a container, you can do better in two ways: send smaller updates, and start faster.',
      { h: 'Layers', p: 'Your libraries take up many megabytes and rarely change. Your own code is small and changes every day. Take the jar apart, and copy the libraries first. For the next release, only the last small layer has to be sent and loaded.' },
      { h: 'Remember the start', p: 'Java spends much of its start with reading and checking classes. From Java 25 on, it can do this work once and keep the result in a file, called the AOT cache. In the Dockerfile, the app starts once while the image is built, writes the file and stops. Every later start uses it. A small test app then needed 1.5 seconds to start, instead of 2.7. In return, the file adds about 60 MB to every new image. If your app rarely restarts, leave this step out.' },
      { h: 'Memory', p: 'By default, Java uses only a quarter of the memory in a container for its objects. If the container runs nothing else, let it use more, for example 75 percent. The rest is for threads, for classes and for Java itself. If you allow 100 percent, the platform will end your app for using too much.' },
      { h: 'Other ways', p: '`./mvnw spring-boot:build-image` builds a good image without a Dockerfile. GraalVM can turn the app into a native program that starts in a fraction of a second and uses little memory. In return, the build takes minutes, and some libraries need extra care.' },
    ],
    code: `# 1. Take the jar apart
FROM eclipse-temurin:25-jre AS builder
WORKDIR /builder
COPY target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract \\
  --layers --destination extracted

# 2. Copy the layers, starting with the ones that rarely change
FROM eclipse-temurin:25-jre
WORKDIR /application
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./

# 3. Start once, and remember which classes were loaded
RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh \\
  -jar application.jar

USER 1000
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-XX:MaxRAMPercentage=75", \\
  "-jar", "application.jar"]`,
    notes: [
      ['AS builder', 'A first image, used only for preparation. It does not end up in the result.'],
      ['--layers', 'Spring Boot brings this tool along in every jar.'],
      ['-Dspring.context.exit=onRefresh', 'The app starts up to the point where it would take requests, and then stops.'],
      ['USER 1000', 'Runs without the rights of root.'],
    ],
    insight: 'While the image is built, there is no database. If your app connects to one during the start, give this first run settings that skip it. The documentation of Spring Boot has a page about the "training run".',
    keyPoints: ['Libraries in the first layers, your own code in the last.', 'With Java 25, the AOT cache makes every start faster.', 'Leave some of the memory for Java itself.'],
    mistake: 'Setting a fixed amount of memory, such as `-Xmx4g`, in the image. In a container with 2 GB, the app will be killed under load. Use a percentage, and it fits everywhere.',
    exercise: fill('Complete the part that runs in production.', `⟦FROM⟧ eclipse-temurin:25-jre
WORKDIR /application
⟦COPY⟧ --from=⟦builder⟧ /builder/extracted/⟦dependencies⟧/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/⟦application⟧/ ./

⟦USER⟧ 1000
ENTRYPOINT ["⟦java⟧", "-XX:MaxRAMPercentage=⟦75⟧", "-jar", "application.jar"]`, 'The libraries come first, and your own code comes last. Let Java use three quarters of the memory.'),
    questions: [
      q('Why are the libraries copied before your own code?', ['They rarely change, so their layer can be reused', 'Java has to read them in alphabetical order', 'Your own code would not compile otherwise'], 'After a small change in your code, only the last layer has to be built and sent.'),
      q('What does the AOT cache improve?', ['The time that the app needs to start', 'The speed of database queries', 'The size of the JSON answers'], 'That matters when the platform starts a new server because many people arrive at once.'),
      q('Your container has 1 GB, and Java may use 100 percent of it for objects. What will happen under load?', ['The platform ends the app for using too much memory', 'Java deletes old requests to make room', 'The app becomes slower, but keeps running'], 'Java needs memory for threads and classes too. Together that is more than 1 GB.'),
    ],
  },
];
