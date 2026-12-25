package com.example.product;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name="products")
public class Product {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;
    @Column(nullable=false, length=120)
    public String name;
    @Column(nullable=false, precision=10, scale=2)
    public BigDecimal price;

    protected Product() {}
    Product(ProductInput input) {
        name = input.name().strip();
        price = input.price();
    }
}
