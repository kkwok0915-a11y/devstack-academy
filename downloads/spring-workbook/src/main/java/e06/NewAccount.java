package e06;

// Lesson: Check the input, handle the errors
//
// 1. An email address is needed, and it has to look like one.
// 2. The name is needed, and has at most 50 characters. Spaces alone are no name.
// 3. The age is at least 16.
//
// Then finish AccountController and ErrorHandler.

record NewAccount(String email, String name, int age) {}
