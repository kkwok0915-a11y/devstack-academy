package e10;

import java.util.Optional;
import org.springframework.web.client.RestClient;

// Lesson: Call another service
//
// The weather service answers GET /weather/{city} with {"city": "Adelaide", "text": "Sunny"}.
// It is not very reliable, and your page has to work without it.
//
// 1. Return the text.
// 2. For 404, there is no weather for this city: return an empty Optional at once.
// 3. For 503, try again, at most three times in all. If it still fails, return an empty
//    Optional. The page is then shown without the weather.
// 4. If the service cannot be reached at all, return an empty Optional.

public class WeatherClient {

  private final RestClient http;

  public WeatherClient(RestClient http) {
    this.http = http;
  }

  public Optional<String> weatherIn(String city) {
    return Optional.empty(); // your code here
  }
}
