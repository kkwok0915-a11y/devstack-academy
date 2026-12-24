package e06;

import org.springframework.web.bind.annotation.RestControllerAdvice;

// Turn errors into problem details:
//
//   A broken rule      400, the title "Check your input", and in "fields" the names of the
//                      wrong fields in alphabetical order, for example ["age", "email"]
//   EmailTaken         409, and the title "This email address already has an account"

@RestControllerAdvice
class ErrorHandler {

  // your code here
}
