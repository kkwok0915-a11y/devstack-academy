package e12;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

// Lesson: Sign-in with tokens
//
//   GET /opening-hours    everybody
//   GET /reports          only tokens with the scope "admin"
//   everything else       everybody with a valid token
//
// The app sends its token in the header Authorization, and uses no cookies. So switch CSRF
// protection off, keep no sessions, and accept JWTs.

@Configuration
class SecurityConfig {

  @Bean
  SecurityFilterChain security(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(rules -> rules.anyRequest().permitAll()).build(); // your code here
  }
}
