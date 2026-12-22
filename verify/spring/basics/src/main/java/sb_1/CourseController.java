package sb_1;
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

@RestController
@RequestMapping("/api/courses")
class CourseController {

  record CourseDto(long id, String title, String level) {}

  private static final List<CourseDto> COURSES = List.of(
      new CourseDto(1, "Java basics", "beginner"),
      new CourseDto(2, "Virtual threads", "pro"));

  // GET /api/courses?level=pro
  @GetMapping
  List<CourseDto> list(@RequestParam(defaultValue = "beginner") String level) {
    return COURSES.stream()
        .filter(course -> course.level().equals(level))
        .toList();
  }

  // GET /api/courses/2
  @GetMapping("/{id}")
  CourseDto one(@PathVariable long id) {
    return COURSES.stream()
        .filter(course -> course.id() == id)
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}
