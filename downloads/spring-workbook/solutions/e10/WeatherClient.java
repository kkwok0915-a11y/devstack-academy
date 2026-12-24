package e10;

import java.util.Optional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

public class WeatherClient {

  private static final int ATTEMPTS = 3;

  record Weather(String city, String text) {}

  private final RestClient http;

  public WeatherClient(RestClient http) {
    this.http = http;
  }

  public Optional<String> weatherIn(String city) {
    for (int attempt = 1; attempt <= ATTEMPTS; attempt++) {
      try {
        var weather = http.get().uri("/weather/{city}", city).retrieve().body(Weather.class);
        return Optional.ofNullable(weather).map(Weather::text);
      } catch (HttpServerErrorException.ServiceUnavailable tryAgain) {
        // In a real project, wait a little longer each time.
      } catch (HttpClientErrorException | HttpServerErrorException | ResourceAccessException noWeather) {
        return Optional.empty();
      }
    }
    return Optional.empty();
  }
}
