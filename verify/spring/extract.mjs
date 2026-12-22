// Writes the Java code of the lessons into packages, together with the import lines that the lessons leave out.
import { mkdirSync, writeFileSync } from 'node:fs';
import { code, exercise, swap } from '../lessons.mjs';

const here = new URL('./', import.meta.url);
export function put(path, text) {
  const file = new URL(path, here);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, text);
}

const WEB = `import module java.base;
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
`;
const DATA = `import jakarta.persistence.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
`;
const TEST = `import module java.base;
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
`;

const MAIN = (pkg) => `package ${pkg};
@org.springframework.boot.autoconfigure.SpringBootApplication
public class App { public static void main(String[] args) { org.springframework.boot.SpringApplication.run(App.class, args); } }
`;

// module, package, file, imports, code
function lesson(module, pkg, file, imports, text, { app = true, test = false } = {}) {
  put(`${module}/src/${test ? 'test' : 'main'}/java/${pkg.replaceAll('.', '/')}/${file}.java`, `package ${pkg};\n${imports}\n${text}\n`);
  if (app && !test) put(`${module}/src/main/java/${pkg.replaceAll('.', '/')}/App.java`, MAIN(pkg));
}

// ---------------- Plain Java, run as scripts ----------------
for (const id of ['sb-j1', 'sb-j2']) {
  put(`scripts/${id}/Main.java`, code(id));
  put(`scripts/${id}x/Main.java`, exercise(id));
}

// ---------------- Basics ----------------
lesson('basics', 'sb_b1', 'ShopApplication', WEB, code('sb-b1'), { app: false });
lesson('basics', 'sb_1', 'CourseController', WEB, code('sb-1'));
lesson('basics', 'sb_1x', 'BookController', WEB, exercise('sb-1'));
lesson('basics', 'sb_2', 'EnrollmentService', WEB, code('sb-2'));
lesson('basics', 'sb_2x', 'InvitationService', WEB, exercise('sb-2'));
lesson('basics', 'sb_i1', 'ItemController', WEB, code('sb-i1'));
lesson('basics', 'sb_i1x', 'ListController', WEB, exercise('sb-i1'));
lesson('basics', 'sb_3', 'ItemController', WEB, code('sb-3'));
lesson('basics', 'sb_3x', 'AccountController', WEB, swap(exercise('sb-3'), ['{ /* ... */ }', '{ if (input.email().startsWith("taken")) throw new EmailTaken(); }']));

const entity = code('sb-4', 'Item.java');
const repository = code('sb-4', 'ItemRepository.java');
lesson('basics', 'sb_4', 'Item', WEB + DATA, entity);
lesson('basics', 'sb_4', 'ItemRepository', WEB + DATA, repository);
lesson('basics', 'sb_4', 'ItemService', WEB + DATA, code('sb-4', 'ItemService.java'));
lesson('basics', 'sb_4x', 'Member', WEB + DATA.replace('jakarta.persistence.*', 'jakarta.persistence.*'), exercise('sb-4'));

lesson('basics', 'sb_i2', 'ShopApplication', WEB, code('sb-i2', 'ShopSettings.java'), { app: false });
lesson('basics', 'sb_i2', 'Item', WEB + DATA, entity);
put('basics/src/main/resources/sb_i2/application.yaml', code('sb-i2', 'application.yaml'));
put('basics/src/main/resources/sb_i2x/application.yaml', exercise('sb-i2'));
put('basics/src/main/resources/db/migration/V1__create_items.sql', code('sb-i2', 'V1__create_items.sql'));

lesson('basics', 'sb_a1', 'Item', WEB + DATA, entity);
lesson('basics', 'sb_a1', 'ItemRepository', WEB + DATA, repository);
lesson('basics', 'sb_a1', 'ItemServiceTest', TEST, code('sb-a1', 'Rules'), { test: true });
lesson('basics', 'sb_a1', 'ItemControllerTest', TEST, code('sb-a1', 'Web'), { test: true });
lesson('basics', 'sb_a1', 'ItemRepositoryTest', TEST, code('sb-a1', 'Database'), { test: true });
lesson('basics', 'sb_a1', 'ItemControllerExerciseTest', TEST, exercise('sb-a1').replace('class ItemControllerTest', 'class ItemControllerExerciseTest'), { test: true });
put('basics/src/main/java/sb_a1/App.java', MAIN('sb_a1'));

lesson('basics', 'sb_5', 'ShoppingListRepository', WEB + DATA, code('sb-5'));
lesson('basics', 'sb_5x', 'OrderRepository', WEB.replace('import org.springframework.core.annotation.Order;\n', '') + DATA, exercise('sb-5'));

const CLIENT = `${WEB}import org.springframework.resilience.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.registry.ImportHttpServices;
import org.slf4j.*;
`;
lesson('basics', 'sb_a2', 'PriceClient', CLIENT, code('sb-a2', 'PriceClient.java'));
lesson('basics', 'sb_a2', 'PriceService', `${CLIENT}import sb_a2.PriceClient.Price;`, code('sb-a2', 'PriceService.java'));
put('basics/src/main/resources/sb_a2/application.yaml', code('sb-a2', 'application.yaml'));
lesson('basics', 'sb_a2x', 'SuggestionClient', CLIENT, exercise('sb-a2'));

lesson('basics', 'sb_6', 'RouteService', CLIENT, code('sb-6'));
lesson('basics', 'sb_6x', 'PdfService', CLIENT, exercise('sb-6'));

const EVENTS = `${WEB + DATA}import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.*;
import org.springframework.transaction.event.*;
`;
lesson('basics', 'sb_a3', 'Item', WEB + DATA, entity);
lesson('basics', 'sb_a3', 'ItemRepository', WEB + DATA, repository);
lesson('basics', 'sb_a3', 'ItemAdded', EVENTS, code('sb-a3'));
lesson('basics', 'sb_a3x', 'AccountCreated', EVENTS, exercise('sb-a3'));

put('basics/src/main/resources/sb_8/application.yaml', code('sb-8'));
put('basics/src/main/resources/sb_8x/application.yaml', exercise('sb-8'));

lesson('basics', 'mb_2', 'ItemController', WEB, code('mb-2', 'Spring Boot'));
lesson('basics', 'mb_2x', 'MemberController', WEB, exercise('mb-2'));
lesson('basics', 'mb_3', 'ItemDto', WEB + 'import java.time.temporal.ChronoUnit;\n', code('mb-3', 'Spring Boot'));
lesson('basics', 'mb_13', 'TellMembers', `${EVENTS}import com.eatthepath.pushy.apns.*;
import com.eatthepath.pushy.apns.auth.ApnsSigningKey;
import com.eatthepath.pushy.apns.util.*;
import org.springframework.beans.factory.annotation.Value;
`, code('mb-13', 'Spring Boot'));
console.log('written');

// ---------------- With sign-in ----------------
const SECURITY = `${WEB}import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.jdbc.core.simple.JdbcClient;
`;
lesson('secure', 'sb_7', 'SecurityConfig', SECURITY, code('sb-7'));
lesson('secure', 'sb_7x', 'SecurityConfig', SECURITY, `@Configuration class SecurityConfig {\n${exercise('sb-7')}\n}`);
lesson('secure', 'sb_p1', 'ListAccess', SECURITY, code('sb-p1'));
lesson('secure', 'sb_p1', 'SecurityConfig', SECURITY, code('sb-7'));
lesson('secure', 'sb_p1x', 'ListAccess', SECURITY, exercise('sb-p1')
  .replaceAll(/(boolean isMember.*?)\{ \/\* \.\.\. \*\/ \}/g, '$1{ return userId.equals("mia") || userId.equals("ben"); }')
  .replaceAll(/(boolean isOwner.*?)\{ \/\* \.\.\. \*\/ \}/g, '$1{ return userId.equals("mia"); }')
  .replace(/(ItemDto add.*?)\{ \/\* \.\.\. \*\/ \}/, '$1{ return new ItemDto(input.name()); }')
  .replace(/(void delete.*?)\{ \/\* \.\.\. \*\/ \}/, '$1{ }'));
lesson('secure', 'sb_p1x', 'SecurityConfig', SECURITY, code('sb-7'));
put('secure/src/main/resources/sb_8/application.yaml', code('sb-8'));

// The Spring Boot parts of the "Mobile + backend" lessons, together in one server
const mobile = (file, imports, text) => lesson('secure', 'mobile', file, SECURITY + imports, text, { app: false });
mobile('ItemController', '', code('mb-2', 'Spring Boot'));
mobile('SecurityConfig', '', code('mb-6', 'Spring Boot'));
mobile('RefreshService', '', code('mb-7', 'Spring Boot'));
mobile('AddItemController', '', `record NewItem(@NotNull UUID id, @NotBlank @Size(max = 100) String name) {}
record ItemDto(UUID id, String name, boolean done) {}
@RestController class AddItemController {
  private final JdbcClient db;
  AddItemController(JdbcClient db) { this.db = db; }
${code('mb-8', 'Spring Boot')}
}`);
mobile('ProblemHandler', 'import org.slf4j.MDC;\n', code('mb-9', 'Spring Boot'));
mobile('HistoryController', '', code('mb-10', 'Spring Boot'));
mobile('ChangesController', '', code('mb-11', 'Spring Boot'));
mobile('PhotoController', 'import software.amazon.awssdk.services.s3.presigner.S3Presigner;\n', code('mb-12', 'Spring Boot'));
mobile('ItemChanges', 'import org.springframework.transaction.annotation.Transactional;\nimport tools.jackson.databind.json.JsonMapper;\n', code('mb-14', 'Spring Boot'));
mobile('ListsController', '', code('mb-16', 'Spring Boot'));
mobile('ListController', '', code('mb-17', 'Spring Boot'));
mobile('RequestIdFilter', 'import jakarta.servlet.*;\nimport jakarta.servlet.http.*;\nimport org.slf4j.MDC;\nimport org.springframework.web.filter.OncePerRequestFilter;\n', code('mb-18', 'Spring Boot'));

// ---------------- Modules ----------------
put('modules/src/test/java/com/example/shop/ModulesTest.java', `package com.example.shop;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
${code('sb-p2', 'ModulesTest.java')}`);
put('modules/src/main/java/com/example/shop/notifications/package-info.java', code('sb-p2', 'package-info.java'));
const [, paymentsInfo] = exercise('sb-p2').split('// package-info.java: payments may use only the module "users"\n');
put('modules/src/main/java/com/example/shop/payments/package-info.java', `${paymentsInfo}\n\nimport org.springframework.modulith.ApplicationModule;\n`);
