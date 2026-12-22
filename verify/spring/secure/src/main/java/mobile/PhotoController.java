package mobile;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.jdbc.core.simple.JdbcClient;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@RestController
class PhotoController {

  record UploadTicket(String url, String key) {}

  private final S3Presigner presigner;

  PhotoController(S3Presigner presigner) {
    this.presigner = presigner;
  }

  @PostMapping("/items/{id}/photo")
  @PreAuthorize("@items.canChange(#id, authentication.name)")
  @ResponseStatus(HttpStatus.CREATED)
  UploadTicket ticket(@PathVariable UUID id) {
    String key = "photos/" + UUID.randomUUID() + ".jpg";
    var signed = presigner.presignPutObject(request -> request
        .signatureDuration(Duration.ofMinutes(5))
        .putObjectRequest(put -> put
            .bucket("shopping-photos")
            .key(key)
            .contentType("image/jpeg")));
    return new UploadTicket(signed.url().toString(), key);
  }
}
