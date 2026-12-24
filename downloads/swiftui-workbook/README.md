# SwiftUI workbook

8 exercises for the SwiftUI track of [DevStack Academy](https://devstack-academy.vercel.app/#track-swiftui), one for each lesson. You write the code, look at the screen in a preview, and tests tell you when it is right.

## Start

You need a Mac with Xcode 16 or newer.

1. Unpack the folder, and open `Package.swift` with Xcode.
2. At the top of the window, choose "My Mac" or an iPhone Simulator.
3. Open the first file in `Sources/Screens`. The task stands at the top. Show the preview with Editor > Canvas.
4. Write your code, then press Command-U to run the tests.

Nearly all tests fail at first. That is how it should be. Each one you turn green is a step done.

In the terminal, you can run the tests of a single exercise:

```bash
swift test --filter Exercise01
```

The tests check the logic behind each screen. Whether it looks good is up to you, so also try dark mode, large text and a small phone in the preview.

## If you are stuck

Read the message of the failing test first. It says what was expected, and what your code did. Then go back to the lesson. A possible solution for every exercise is in the folder `Solutions`. Try for at least ten minutes before you look, and then write it again without looking.
