package sb_a1;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.testcontainers.junit.jupiter.*;
import org.testcontainers.postgresql.PostgreSQLContainer;

@WebMvcTest(ItemController.class)
class ItemControllerTest {

  @Autowired MockMvcTester mvc;
  @MockitoBean ItemService service;

  @Test
  void refusesAnItemWithoutAName() {
    assertThat(mvc.post().uri("/lists/7/items")
        .contentType(MediaType.APPLICATION_JSON)
        .content("""
            { "name": "" }
            """))
        .hasStatus(HttpStatus.BAD_REQUEST);

    verifyNoInteractions(service);
  }
}
