# Spring workbook

14 exercises for the Spring Boot track of [DevStack Academy](https://devstack-academy.vercel.app/#track-springboot). You write the code, and tests tell you when it is right. The first two are about Java itself.

## Start

You need [Java 25](https://adoptium.net) and [Maven](https://maven.apache.org/install.html), or an editor that brings Maven along, such as IntelliJ IDEA or VS Code with the Java extensions. You need no database: the tests use a small one in memory.

1. Unpack the folder, and open it in your editor.
2. Open the first file in `src/main/java/e01`. The task stands at the top.
3. Write your code, then run the tests of this exercise:

```bash
mvn test -Dtest="e01.*Test"
```

The tests fail at first. That is how it should be. Each one you turn green is a step done. `mvn test` runs all exercises.

| Folder | Lesson |
| --- | --- |
| e01 | Java basics: values, methods and records |
| e02 | Java basics: lists, streams and missing values |
| e03 | Controllers that return data |
| e04 | Constructor injection |
| e05 | Create, change and delete |
| e06 | Check the input, handle the errors |
| e07 | Spring Data JPA and transactions |
| e08 | Settings, profiles and database changes |
| e09 | Fixing the N+1 query problem |
| e10 | Call another service |
| e11 | Events and work in the background |
| e12 | Sign-in with tokens |
| e13 | Who may do what |
| e14 | Health, metrics and graceful shutdown |

## If you are stuck

Read the message of the failing test first. It says what was expected, and what your code returned. Then go back to the lesson. A possible solution for every exercise is in the folder `solutions`. Try for at least ten minutes before you look, and then write it again without looking.
