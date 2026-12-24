package e13;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;

@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class NoteServiceTest {

  @Autowired private NoteService service;
  @Autowired private NoteStore store;

  @BeforeEach
  void fill() {
    store.save(new Note(1, "mia", "Buy a present for Tom"));
  }

  @Test
  @WithMockUser("mia")
  void theOwnerReadsAndDeletes() {
    assertThat(service.read(1).text()).startsWith("Buy");
    service.delete(1);
    assertThat(store.find(1)).isEmpty();
  }

  @Test
  @WithMockUser("tom")
  void nobodyElseReadsOrDeletes() {
    assertThatThrownBy(() -> service.read(1)).isInstanceOf(AccessDeniedException.class);
    assertThatThrownBy(() -> service.delete(1)).isInstanceOf(AccessDeniedException.class);
    assertThat(store.find(1)).isPresent();
  }

  @Test
  @WithMockUser(username = "boss", roles = "ADMIN")
  void anAdminDeletesButDoesNotRead() {
    assertThatThrownBy(() -> service.read(1)).isInstanceOf(AccessDeniedException.class);
    service.delete(1);
    assertThat(store.find(1)).isEmpty();
  }

  @Test
  @WithMockUser("tom")
  void aMissingNoteLooksLikeAForeignOne() {
    assertThatThrownBy(() -> service.read(99)).isInstanceOf(AccessDeniedException.class);
  }
}
