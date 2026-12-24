package e06;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record NewAccount(
    @NotBlank @Email String email,
    @NotBlank @Size(max = 50) String name,
    @Min(16) int age) {}
