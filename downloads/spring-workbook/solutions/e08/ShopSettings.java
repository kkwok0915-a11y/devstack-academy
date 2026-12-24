package e08;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("shop")
public record ShopSettings(
    @NotBlank String currency,
    @Min(1) @Max(1000) @DefaultValue("500") int maxItems,
    @DefaultValue("3d") Duration deliveryTime) {}
