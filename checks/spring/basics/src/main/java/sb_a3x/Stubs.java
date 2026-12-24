package sb_a3x;
import java.util.concurrent.*;
import jakarta.persistence.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.stereotype.Component;
@Entity class Account { @Id String email; protected Account() {} Account(String email) { this.email = email; } }
interface AccountRepository extends JpaRepository<Account, String> {}
@Component class Mailer { final BlockingQueue<String> sent = new LinkedBlockingQueue<>(); void welcome(String email) { sent.add(email); } }
@Configuration @EnableAsync class Config {}
