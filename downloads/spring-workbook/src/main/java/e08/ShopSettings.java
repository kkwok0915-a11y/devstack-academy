package e08;

import java.time.Duration;

// Lesson: Settings, profiles and database changes
//
// Read these settings from application.yaml or from environment variables:
//
//   shop.currency            has to be there, for example AUD
//   shop.max-items           a number from 1 to 1000, and 500 if nobody sets it
//   shop.delivery-time       a duration such as 2d or 36h, and 3 days if nobody sets it
//
// If a value is wrong, the application must not start.
// Look for @ConfigurationProperties, @DefaultValue and @Validated.

public record ShopSettings(String currency, int maxItems, Duration deliveryTime) {}
