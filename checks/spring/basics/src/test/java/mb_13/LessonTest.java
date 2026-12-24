package mb_13;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import com.eatthepath.pushy.apns.*;
class LessonTest {
  @Test void push() throws Exception {
    var pair = KeyPairGenerator.getInstance("EC"); pair.initialize(new java.security.spec.ECGenParameterSpec("secp256r1")); var keys = pair.generateKeyPair();
    var file = File.createTempFile("key", ".p8");
    Files.writeString(file.toPath(), "-----BEGIN PRIVATE KEY-----\n" + Base64.getMimeEncoder(64, "\n".getBytes()).encodeToString(keys.getPrivate().getEncoded()) + "\n-----END PRIVATE KEY-----\n");
    var client = new PushConfig().apple(file, "TEAM42", "KEY123");
    assertThat(client).isNotNull();
    System.out.println("LESSON mb-13 Pushy compiles and builds a client: " + client.getClass().getSimpleName());
    client.close().get(5, TimeUnit.SECONDS);
  }
}
