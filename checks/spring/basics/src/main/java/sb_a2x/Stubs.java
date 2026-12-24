package sb_a2x;
import org.springframework.context.annotation.Configuration;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.web.service.registry.ImportHttpServices;
@Configuration @EnableResilientMethods @ImportHttpServices(group = "suggestions", types = SuggestionClient.class) class Config {}
