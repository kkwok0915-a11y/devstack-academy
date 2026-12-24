// The complete app of the track "Mobile + backend"
export const EXAMPLE_APPS = {
  mobile: {
    name: 'The finished app',
    zip: 'shopping-list.zip',
    about:
      'The shopping list from this track, complete: the iPhone app, both servers, the database and the tests. Read it, run it, and change it.',
    needs: 'Docker for the servers, and a Mac with Xcode 16 or newer for the app',
  },
};

// Small projects that people download, one exercise for each lesson. They are in /downloads,
// and tools/downloads-plugin.js packs them. `files` says which file belongs to which lesson.
export const WORKBOOKS = {
  swift: {
    name: 'Swift workbook',
    zip: 'swift-workbook.zip',
    needs: 'a Mac with Xcode 16 or newer, or Swift 6 on Linux or Windows',
    open: 'Open `Package.swift`, write your code, and press Command-U to run the tests.',
    folder: 'Sources/Workbook',
    files: {
      'sf-1': 'Exercise01_Values.swift',
      'sf-2': 'Exercise02_Decisions.swift',
      'sf-3': 'Exercise03_Functions.swift',
      'sf-4': 'Exercise04_Collections.swift',
      'sf-5': 'Exercise05_Optionals.swift',
      'sf-6': 'Exercise06_Types.swift',
      'sf-7': 'Exercise07_Closures.swift',
      'sf-8': 'Exercise08_Classes.swift',
      'sf-9': 'Exercise09_Generics.swift',
      'sf-10': 'Exercise10_JSON.swift',
      'sf-11': 'Exercise11_Memory.swift',
      'sf-12': 'Exercise12_Concurrency.swift',
      'sf-13': 'Exercise13_Testing.swift',
    },
  },
  swiftui: {
    name: 'SwiftUI workbook',
    zip: 'swiftui-workbook.zip',
    needs: 'a Mac with Xcode 16 or newer',
    open: 'Open `Package.swift`, look at your screen in the preview, and press Command-U to run the tests.',
    folder: 'Sources/Screens',
    files: {
      'sw-1': 'Exercise01_Views.swift',
      'sw-2': 'Exercise02_Bindings.swift',
      'sw-3': 'Exercise03_Observable.swift',
      'sw-4': 'Exercise04_Navigation.swift',
      'sw-5': 'Exercise05_Loading.swift',
      'sw-6': 'Exercise06_Layout.swift',
      'sw-7': 'Exercise07_MainActor.swift',
      'sw-8': 'Exercise08_Performance.swift',
    },
  },
  springboot: {
    name: 'Spring workbook',
    zip: 'spring-workbook.zip',
    needs: 'Java 25 and Maven, or an editor such as IntelliJ IDEA that brings Maven along',
    open: 'Open the folder in your editor, write your code, and run the tests of this exercise.',
    folder: 'src/main/java',
    files: {
      'sb-j1': 'e01',
      'sb-j2': 'e02',
      'sb-1': 'e03',
      'sb-2': 'e04',
      'sb-i1': 'e05',
      'sb-3': 'e06',
      'sb-4': 'e07',
      'sb-i2': 'e08',
      'sb-5': 'e09',
      'sb-a2': 'e10',
      'sb-a3': 'e11',
      'sb-7': 'e12',
      'sb-p1': 'e13',
      'sb-8': 'e14',
    },
  },
};
