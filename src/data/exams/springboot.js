import { code, line, pick, prints, typed } from './kinds.js';

export const SPRINGBOOT_EXAM = {
  'sb-j1': [
    prints(code`
void main() {
  int a = 7 / 2;
  double b = 7 / 2;
  double c = 7 / 2.0;
  IO.println(a + " " + b + " " + c);
}`,
      '3 3.0 3.5',
      'Java calculates first, and only then looks at the variable. Two whole numbers give 3, also for b. One `2.0` changes the calculation.'),
    prints(code`
void main() {
  String a = "tea";
  String b = new String("tea");
  IO.println(a == b);
  IO.println(a.equals(b));
}`,
      'false\ntrue',
      '`==` asks whether it is the same object. For texts and other objects, compare the content with `equals`.'),
  ],
  'sb-j2': [
    prints(code`
void main() {
  var numbers = new ArrayList<>(List.of(5, 3, 8));
  numbers.remove(1);
  IO.println(numbers);
}`,
      '[5, 8]',
      '`remove` with an `int` takes the place in the list, and place 1 is the 3. To remove a value, write `remove(Integer.valueOf(5))`.'),
    prints(code`
void main() {
  List<String> names = List.of("Tom", "Mia", "Ana", "Bo");
  String first = names.stream()
      .filter(name -> name.contains("a"))
      .sorted()
      .findFirst()
      .orElse("nobody");
  IO.println(first);
}`,
      'Ana',
      'Mia and Ana have a small a, and `sorted` puts Ana first.'),
    line('This program stops with an exception. In which line?', code`
void main() {
  List<String> cart = List.of("Tea");
  List<String> copy = new ArrayList<>(cart);
  copy.add("Milk");
  cart.add("Bread"); «
  IO.println(copy.size());
}`,
      '`List.of` makes a list that cannot change. The copy is a normal `ArrayList`, so it can.'),
  ],
  'sb-b1': [
    pick('Does Spring find the Mailer?', code`
// com/example/shop/ShopApplication.java
package com.example.shop;
@SpringBootApplication
public class ShopApplication { }

// com/example/mail/Mailer.java
package com.example.mail;
@Service
public class Mailer { }`,
      ['No, it searches only below shop', 'No, a Mailer needs @Component', 'Yes, because of @Service', 'Yes, it searches everything'],
      'The search starts in the package of the application class and goes down from there. Move the class to `com.example`, or the Mailer below shop.'),
  ],
  'sb-1': [
    pick('What does GET /books/7 answer?', code`
@RestController
class BookController {
  @GetMapping("/books/{id}")
  Book one(@RequestParam long id) {
    return books.find(id);
  }
}`,
      ['400, the id is missing', '404, there is no such address', '200, with the book 7', '500, the id is null'],
      '`@RequestParam` looks behind the question mark, as in `?id=7`. For a part of the path, it is `@PathVariable`.'),
    line('Spring looks for a page with the name "Hello" instead of sending the text. Which line has to change?', code`
@Controller «
@RequestMapping("/api")
class HelloController {
  @GetMapping("/hello")
  String hello() {
    return "Hello";
  }
}`,
      'In a `@Controller`, a text is the name of a page. `@RestController` sends what the method returns.'),
  ],
  'sb-2': [
    pick('Mia adds tea, and then Tom adds milk. What does Tom see?', code`
@Service
class CartService {
  private final List<String> items = new ArrayList<>();

  void add(String item) { items.add(item); }
  List<String> items() { return items; }
}`,
      ['Tea and milk', 'Only milk', 'Only tea', 'An empty list'],
      'Spring makes one object of each service, and all people share it. Data of one person belongs into the database.'),
  ],
  'sb-i1': [
    line('The text of every new todo is null. Which line forgets something?', code`
record NewTodo(String text) {}

@PostMapping("/todos")
@ResponseStatus(HttpStatus.CREATED)
Todo add(NewTodo input) { «
  return store.add(input.text());
}`,
      'Without `@RequestBody`, Spring looks for the text in the address and not in the JSON.'),
    pick('Which status does DELETE /todos/99 send? There is no todo 99.', code`
@DeleteMapping("/todos/{id}")
@ResponseStatus(HttpStatus.NO_CONTENT)
void delete(@PathVariable long id) {
  if (!store.delete(id)) {
    throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }
}`,
      ['404', '204', '200', '500'],
      '`@ResponseStatus` counts only when the method ends normally. The exception brings its own status.'),
  ],
  'sb-3': [
    pick('The request is {"name": "", "age": 3}. What does the server answer?', code`
record NewUser(@NotBlank String name, @Min(16) int age) {}

@PostMapping("/users")
@ResponseStatus(HttpStatus.CREATED)
User create(@RequestBody NewUser input) {
  return users.add(input.name(), input.age());
}`,
      ['201, nobody checks the rules', '400, because of the name only', '400, because of name and age', '500, from the database'],
      'The rules only stand there. `@Valid` in front of the parameter switches them on.'),
  ],
  'sb-4': [
    pick('Somebody calls `placeAll`. How many transactions are there?', code`
@Service
class OrderService {
  public void placeAll(List<Order> orders) {
    orders.forEach(order -> place(order));
  }

  @Transactional
  public void place(Order order) {
    stock.take(order.item());
    repository.save(order);
  }
}`,
      ['None that covers a whole place()', 'One for all orders together', 'One for each order', 'One for the first order'],
      'Spring stands around the object like a guard at the door. A call from inside does not pass the door, so `@Transactional` has no effect. Move `place` to another class.'),
    pick('There is no `save`. What happens to the new name?', code`
@Transactional
public void rename(long id, String name) {
  var user = users.findById(id).orElseThrow();
  user.setName(name);
}`,
      ['It is saved at the end', 'It is lost', 'It is saved after a restart', 'It throws an exception'],
      'Within a transaction, Hibernate watches the objects that it has loaded, and writes their changes by itself.'),
    pick('Is the order in the database afterwards?', code`
@Transactional
public void pay(Order order) throws IOException {
  orders.save(order);
  if (!bank.isOpen()) {
    throw new IOException("The bank does not answer");
  }
}`,
      ['Yes, this exception undoes nothing', 'Yes, save ends the transaction', 'No, every exception undoes it', 'No, the bank was closed'],
      'By default, Spring undoes a transaction only for a `RuntimeException` or an `Error`. For others, write `@Transactional(rollbackFor = Exception.class)`.'),
  ],
  'sb-i2': [
    typed('On which port does the application listen?', code`
# application.yaml
server.port: 8080

# application-prod.yaml
server.port: 8081

$ SPRING_PROFILES_ACTIVE=prod SERVER_PORT=9000 java -jar shop.jar`,
      '9000',
      'The profile beats the general file, and the environment beats both. So one build fits every place.', 'yaml'),
    pick('What happens at the next start in production?', code`
db/migration/
  V1__create_items.sql   ran last month, somebody edited it today
  V2__add_price.sql      new`,
      ['Flyway refuses to start', 'Both files run', 'Only V2 runs', 'Nothing runs'],
      'Flyway remembers a checksum of each file, and V1 is no longer the same. Never edit an old file. Write a new one.', 'text'),
  ],
  'sb-a1': [
    line('This test takes eight seconds for one small calculation. Which line can go?', code`
@SpringBootTest «
class PriceTest {
  @Test
  void addsTheTax() {
    var price = new Price(100);
    assertThat(price.withTax(10)).isEqualTo(new Price(110));
  }
}`,
      'It starts the whole application, and the test does not use it. A plain class needs a plain test.'),
    pick('What does this test prove?', code`
@Test
void findsTheUser() {
  var users = mock(UserRepository.class);
  when(users.findByEmail("a@b.c")).thenReturn(Optional.of(mia));
  assertThat(users.findByEmail("a@b.c")).contains(mia);
}`,
      ['Only that Mockito works', 'That the query is right', 'That the email is unique', 'That Mia is in the database'],
      'The test asks the stand-in for the answer that it has just given to it. Test a query with a real database.'),
  ],
  'sb-5': [
    typed('There are 50 authors, and their books are loaded lazily. How many queries run?', code`
List<Author> authors = authorRepository.findAll();
for (Author author : authors) {
  IO.println(author.getName() + ": " + author.getBooks().size());
}`,
      '51',
      'One for the authors, and one for the books of each author. That is the N+1 problem.'),
    pick('Ana has not written a book yet. Is she in the result?', code`
@Query("select a from Author a join fetch a.books")
List<Author> findAllWithBooks();`,
      ['No, she is missing', 'Yes, with an empty list', 'Yes, with null as books', 'No, the query fails'],
      'A normal `join` keeps only authors with a book. `left join fetch` keeps everybody.'),
  ],
  'sb-a2': [
    typed('The other server never answers in time. How many requests does it get for one call?', code`
@Retryable(maxRetries = 3, includes = ResourceAccessException.class)
public Weather load(String city) {
  return http.get().uri("/weather/{city}", city)
      .retrieve().body(Weather.class);
}`,
      ['4', 'four'],
      'The first attempt is not a retry. One plus three are four, and the person waits for all of them.'),
    pick('The payment works, but the answer gets lost on its way. What can happen?', code`
@Retryable(maxRetries = 3)
public void charge(Order order) {
  http.post().uri("/charges")
      .body(new Charge(order.customer(), order.cents()))
      .retrieve().toBodilessEntity();
}`,
      ['The customer pays twice', 'The payment is undone', 'The customer pays nothing', 'Spring notices it and stops'],
      'For Spring, a lost answer looks like a failure, so it sends the request again. Repeat a payment only with a key that the other side recognises.'),
  ],
  'sb-6': [
    typed('About how many seconds does this take?', code`
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
  for (int i = 0; i < 1000; i++) {
    pool.submit(() -> { Thread.sleep(1000); return 1; });
  }
} // waits until all are finished`,
      ['1', '1 second'],
      'All thousand wait at the same time, and waiting costs a virtual thread almost nothing.'),
    typed('And now with a limit. About how many seconds does it take?', code`
var limit = new Semaphore(10);
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
  for (int i = 0; i < 1000; i++) {
    pool.submit(() -> {
      limit.acquire();
      try { Thread.sleep(1000); } finally { limit.release(); }
      return 1;
    });
  }
}`,
      ['100', '100 seconds'],
      'Only ten at a time get through: 1000 divided by 10. Such a limit protects a database that can handle only ten.'),
  ],
  'sb-a3': [
    line('Customers get a mail for orders that were undone. Which line reacts too early?', code`
@Component
class OrderMails {
  @EventListener «
  void on(OrderPlaced event) {
    mailer.send(event.email(), "Thank you for your order");
  }
}`,
      'A normal listener runs at once, while the transaction is still open. `@TransactionalEventListener` waits until everything is saved.'),
  ],
  'sb-7': [
    line('Everybody with a token can open /api/admin/users. Which line comes too early?', code`
http.authorizeHttpRequests(rules -> rules
    .requestMatchers("/health").permitAll()
    .requestMatchers("/api/**").authenticated() «
    .requestMatchers("/api/admin/**").hasAuthority("SCOPE_admin")
    .anyRequest().denyAll());`,
      'The first rule that fits wins, and /api/admin is also below /api. The stricter rule has to stand above.'),
    typed('CSRF is off, and the server accepts JWTs. Which status does POST /products get without a token?', code`
http.authorizeHttpRequests(rules -> rules
    .requestMatchers(HttpMethod.GET, "/products").permitAll()
    .anyRequest().authenticated());`,
      '401',
      'Only reading is open. Without a token, the server does not know who is asking, and that is 401. 403 would mean: known, but not allowed.'),
  ],
  'sb-p1': [
    pick('Mia has the role USER. Which orders can she read?', code`
@PreAuthorize("hasRole('USER')")
@GetMapping("/orders/{id}")
Order one(@PathVariable long id) {
  return orders.findById(id).orElseThrow();
}`,
      ['Every order of everybody', 'Only her own orders', 'No order at all', 'Only orders without an owner'],
      'The rule checks who she is, and not whether the order is hers. Add the owner to the query or to the rule.'),
    pick('A person has the authority "ADMIN". Does this method run?', code`
@PreAuthorize("hasRole('ADMIN')")
public void deleteUser(long id) {
  users.deleteById(id);
}`,
      ['No, it needs ROLE_ADMIN', 'No, a role is never enough', 'Yes, the names are the same', 'Yes, admins may do all'],
      '`hasRole` puts `ROLE_` in front of the name. `hasAuthority("ADMIN")` compares the name as it is.'),
  ],
  'sb-8': [
    pick('The database is down for five minutes. What happens?', code`
livenessProbe:
  httpGet:
    path: /actuator/health   # also looks at the database
    port: 8080
  periodSeconds: 10
  failureThreshold: 3`,
      ['All instances restart, again and again', 'All instances wait for the database', 'One instance restarts, and helps', 'The database restarts by itself'],
      '"Alive" asks whether a restart would help, and here it does not. Use /actuator/health/liveness. The database belongs to "ready".', 'yaml'),
    pick('A request needs 30 seconds. The server gets the signal to stop after 5 of them. What happens to the request?', code`
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s`,
      ['It is cut off', 'It runs to the end', 'Another server goes on with it', 'It starts again later'],
      'It would need 25 more seconds, and the server waits only 20. Long work belongs into the background.', 'yaml'),
  ],
  'sb-p2': [
    pick('What does the check of Spring Modulith report?', code`
com.example.shop.orders.OrderService
com.example.shop.orders.internal.OrderTable
com.example.shop.mail.MailService    // uses OrderTable`,
      ['mail uses the inside of orders', 'orders uses the inside of mail', 'OrderTable has no interface', 'Nothing, all is fine'],
      'Only classes directly in `orders` are open to others. Everything in a folder below belongs to the module alone.', 'text'),
  ],
  'sb-p3': [
    line('The container may use 512 MB, and the system stops it again and again. Which line is the reason?', code`
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY target/app.jar .
USER nobody
EXPOSE 8080
CMD ["java", "-Xmx512m", "-jar", "app.jar"] «`,
      '`-Xmx` is only the heap. Java needs more for threads, classes and itself. Give it about 75 percent, with `-XX:MaxRAMPercentage=75`.', { lang: 'dockerfile' }),
  ],
};
