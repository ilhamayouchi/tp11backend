package com.example.product;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.*;

@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI customOpenAPI() {
        return new OpenAPI().info(new Info().title("Product API – Spring Boot")
            .version("1.0").description("Gestion des produits avec Spring Boot"));
    }
}
