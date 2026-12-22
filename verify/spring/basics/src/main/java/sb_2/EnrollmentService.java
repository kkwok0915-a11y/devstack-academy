package sb_2;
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

@Service
public class EnrollmentService {

  private final CourseRepository courses;

  public EnrollmentService(CourseRepository courses) {
    this.courses = courses;
  }

  public boolean isOpen(long courseId) {
    return courses.findById(courseId)
        .map(course -> course.freeSeats() > 0)
        .orElse(false);
  }
}
