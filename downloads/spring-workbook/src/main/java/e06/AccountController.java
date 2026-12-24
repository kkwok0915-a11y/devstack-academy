package e06;

import java.util.HashSet;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// One small thing is missing here. Without it, nobody looks at the rules in NewAccount.
@RestController
class AccountController {

  private final Set<String> emails = new HashSet<>();

  @PostMapping("/accounts")
  @ResponseStatus(HttpStatus.CREATED)
  void create(@RequestBody NewAccount input) {
    if (!emails.add(input.email())) throw new EmailTaken();
  }
}
