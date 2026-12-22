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

class ItemServiceTest {

  private final ItemRepository items = mock(ItemRepository.class);
  private final ItemService service = new ItemService(items);

  @Test
  void refusesAnItemWhenTheListIsFull() {
    when(items.countByListId(7)).thenReturn(500L);

    assertThatThrownBy(() -> service.add(7, "Milk"))
        .isInstanceOf(ListIsFull.class);
  }
}
