# Swift workbook

13 exercises for the Swift track of [DevStack Academy](https://devstack-academy.vercel.app/#track-swift), one for each lesson. You write the code, and tests tell you when it is right.

## Start

You need a Mac with Xcode 16 or newer. On Linux and Windows, [install Swift 6](https://www.swift.org/install) instead.

1. Unpack the folder, and open `Package.swift` with Xcode.
2. Open the first file in `Sources/Workbook`. The task stands at the top.
3. Write your code, then press Command-U to run the tests.

All tests fail at first. That is how it should be. Each one you turn green is a step done.

In the terminal, you can run the tests of a single exercise:

```bash
swift test --filter Exercise01
```

## If you are stuck

Read the message of the failing test first. It says what was expected, and what your code returned. Then go back to the lesson. A possible solution for every exercise is in the folder `Solutions`. Try for at least ten minutes before you look, and then write it again without looking.
