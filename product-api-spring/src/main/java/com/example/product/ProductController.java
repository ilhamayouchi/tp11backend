package com.example.product;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.media.Content;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductRepository repo;
    public ProductController(ProductRepository repo) { this.repo = repo; }

    @Operation(summary="Lister les produits", description="Retourne tous les produits du catalogue.")
    @ApiResponse(responseCode="200", description="Liste des produits", useReturnTypeSchema=true)
    @GetMapping
    public List<Product> getAll() { return repo.findAll(); }

    @Operation(summary="Créer un produit", description="Enregistre le nom et le prix puis renvoie le produit identifié.")
    @ApiResponse(responseCode="201", description="Produit créé", useReturnTypeSchema=true)
    @ApiResponse(responseCode="400", description="Nom ou prix invalide", content=@Content)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@Valid @RequestBody ProductInput input) {
        return repo.save(new Product(input));
    }

    @Operation(summary="Consulter un produit", description="Recherche le produit par son identifiant numérique.")
    @ApiResponse(responseCode="200", description="Produit trouvé", useReturnTypeSchema=true)
    @ApiResponse(responseCode="404", description="Produit absent", content=@Content)
    @ApiResponse(responseCode="400", description="Identifiant invalide", content=@Content)
    @GetMapping("/{id}")
    public ResponseEntity<Product> get(@PathVariable Long id) {
        return ResponseEntity.of(repo.findById(id));
    }
}
