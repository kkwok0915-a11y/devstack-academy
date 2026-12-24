package sb_2;
import java.util.*;
import org.springframework.stereotype.*;
interface CourseRepository { Optional<Course> findById(long id); }
record Course(int freeSeats) {}
@Repository class Courses implements CourseRepository { public Optional<Course> findById(long id) { return id == 9 ? Optional.empty() : Optional.of(new Course((int) id)); } }
