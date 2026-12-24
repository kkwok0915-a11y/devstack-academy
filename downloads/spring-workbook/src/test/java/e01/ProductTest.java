package e01;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import org.junit.jupiter.api.Test;

class ProductTest {

  @Test
  void refusesAPriceBelowZero() {
    assertThatIllegalArgumentException().isThrownBy(() -> new Product("Tea", -1));
  }

  @Test
  void aDiscountMakesANewProduct() {
    var tea = new Product("Tea", 500);
    assertThat(tea.withDiscount(20)).isEqualTo(new Product("Tea", 400));
    assertThat(tea.cents()).isEqualTo(500);
    assertThat(new Product("Gum", 99).withDiscount(50).cents()).isEqualTo(49);
  }

  @Test
  void showsThePrice() {
    assertThat(new Product("Tea", 450).priceLabel()).isEqualTo("$4.50");
    assertThat(new Product("Gum", 5).priceLabel()).isEqualTo("$0.05");
    assertThat(new Product("Water", 0).priceLabel()).isEqualTo("Free");
  }
}
