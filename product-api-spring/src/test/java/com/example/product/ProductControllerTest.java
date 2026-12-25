package com.example.product;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:lab","spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
class ProductControllerTest {
    @Autowired MockMvc mvc;

    @Test void createThenList() throws Exception {
        mvc.perform(post("/api/products").contentType("application/json")
            .content("{\"name\":\"Clavier\",\"price\":79.99}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.id").isNumber());
        mvc.perform(get("/api/products")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].name").value("Clavier"));
    }

    @Test void invalidPrice() throws Exception {
        mvc.perform(post("/api/products").contentType("application/json")
            .content("{\"name\":\"Test\",\"price\":-1}")).andExpect(status().isBadRequest());
    }

    @Test void absent() throws Exception {
        mvc.perform(get("/api/products/0")).andExpect(status().isNotFound());
    }
}
