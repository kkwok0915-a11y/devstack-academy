# Shopping list

The complete app from the track "Mobile + backend" of [DevStack Academy](https://devstack-academy.vercel.app/#track-mobile): a shopping list that several people share. There is one iPhone app, and there are two servers that do the same thing, one in Node.js and one in Spring Boot. Change it, break it, and take from it what you need.

What it can do:

- Add, tick off and delete items, also without a connection. The changes are sent later.
- Show at once what other people change while the list is open.
- Create lists, and share them.
- Keep people signed in, with short access tokens and refresh tokens that work once.

## Start

You need [Docker](https://docs.docker.com/get-started/get-docker/) for the servers, and a Mac with Xcode 16 or newer for the app.

1. Start the database and both servers. The first time, this takes a few minutes.

   ```bash
   docker compose up -d --build
   ```

2. Open `ios/Shopping.xcodeproj` in Xcode, choose an iPhone, and press Command-R.
3. Sign in as Mia, and open "Groceries".
4. Choose a second iPhone in Xcode, and run the app there too. Sign in as Tom, with the other server. Tick something off, and watch the first iPhone.

There are no passwords, so this sign-in is only for trying things out. A real app uses a sign-in service, as in the lesson "Sign in from an app".

**On a real iPhone:** choose your team under Signing & Capabilities, and write the name of your Mac into `ios/Shopping/Backend.swift`. The phone and the Mac have to be in the same Wi-Fi.

## Find your way around

| Folder | What is in it | Lessons |
| --- | --- | --- |
| `contract/` | What the app may ask, and a test that both servers have to pass | One contract, two servers. Test and release all parts. |
| `database/` | The tables, and some data to start with | Work without a connection |
| `server-node/` | Express, PostgreSQL and Zod | The Node.js track |
| `server-spring/` | Spring Boot with JdbcClient | The Spring Boot track |
| `ios/Shopping/Network/` | Requests, tokens and the Keychain | An API client for your app. Keep people signed in. |
| `ios/Shopping/Data/` | The copy on the phone, the outbox and the sync | When the connection is bad. Work without a connection. |
| `ios/Shopping/Views/` | The screens | Live updates on the screen |

A good way to read it: follow one tap. Start at `add` in `ItemsView.swift`, go on to `ShoppingStore.swift`, then to `items.js` or `ItemController.java`, and end at the triggers in `database/1-schema.sql`.

## Work on it

For changes to a server, start only the database with Docker, and the server yourself:

```bash
docker compose up -d db

cd server-node && npm install && npm run dev        # port 3000, starts again after each change
cd server-spring && mvn spring-boot:run             # port 8080, needs Java 25 and Maven
```

Run the tests:

```bash
node --test contract/                                   # Node.js
BASE_URL=http://localhost:8080 node --test contract/    # Spring Boot
```

In Xcode, Command-U runs the tests of the app. One of them uses the real Node.js server and two people, so start the servers first.

`docker compose down -v` stops everything, and deletes the data.

## Ideas for your own version

1. Give an item an amount, such as "2 litres". You need to touch every folder, and that is why it is a good exercise. Which part do you have to release first?
2. Let people leave a list. What should happen when the last one leaves?
3. Show who has added an item.
4. Limit a list to 200 items. What should the app do when an item from the outbox no longer fits?

## Before you put it online

- Replace the sign-in without a password, and remove `DEMO_SIGN_IN`.
- Give the server a new `TOKEN_SECRET` and a new database password.
- Use HTTPS, and write the address into `Backend.swift`.
- Limit how often somebody may try to sign in.
- Delete old refresh tokens, and items that were deleted long ago.

Photos and push messages are missing on purpose. They need a file store and an Apple developer account. The lessons "Photos and other large files" and "Push notifications" show how to add them.
