package com.example.shopping;

import com.example.shopping.TokenService.Tokens;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
class AuthController {

  record Person(@NotNull String userId) {}
  record RefreshToken(@NotNull String refreshToken) {}

  private final TokenService tokens;
  private final Members members;
  private final ShoppingApplication.Settings settings;

  AuthController(TokenService tokens, Members members, ShoppingApplication.Settings settings) {
    this.tokens = tokens;
    this.members = members;
    this.settings = settings;
  }

  // Only for development: whoever knows the name is in. A real app uses a sign-in service,
  // as in the lesson "Sign in from an app".
  @PostMapping("/sign-in")
  Tokens signIn(@Valid @RequestBody Person person) {
    if (!settings.demoSignIn()) throw Problem.nothingHere();
    members.checkPerson(person.userId());
    return tokens.create(person.userId(), UUID.randomUUID());
  }

  @PostMapping("/refresh")
  Tokens refresh(@Valid @RequestBody RefreshToken input) {
    return tokens.use(input.refreshToken());
  }

  @PostMapping("/sign-out")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void signOut(@Valid @RequestBody RefreshToken input) {
    tokens.endSession(input.refreshToken());
  }
}
