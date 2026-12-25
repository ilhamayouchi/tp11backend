package com.example.product;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductInput(
    @NotBlank @Size(max=120) String name,
    @NotNull @PositiveOrZero @Digits(integer=8, fraction=2) BigDecimal price
) {}
