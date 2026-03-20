package com.locaydo.controller;

import com.locaydo.dto.*;
import com.locaydo.service.AuthService;
import com.locaydo.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getLatest() {
        return ResponseEntity.ok(productService.getLatest());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductResponse>> getByCategory(
            @PathVariable String category,
            @RequestParam(required = false) String location) {
        return ResponseEntity.ok(productService.getByCategory(category, location));
    }

    @GetMapping("/search")
    public ResponseEntity<List<ProductResponse>> search(
            @RequestParam String keyword,
            @RequestParam(required = false) String location) {
        return ResponseEntity.ok(productService.search(keyword, location));
    }

    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<ProductResponse>> getBySeller(@PathVariable Long sellerId) {
        return ResponseEntity.ok(productService.getBySeller(sellerId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ProductResponse>> getMine(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(productService.getMine(authService.getCurrentUser(ud.getUsername())));
    }

    @PostMapping
    public ResponseEntity<ProductResponse> create(
            @Valid @RequestBody ProductRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.create(req, authService.getCurrentUser(ud.getUsername())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(productService.update(id, req, authService.getCurrentUser(ud.getUsername())));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ProductResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(
                productService.updateStatus(id, req.getStatus(), authService.getCurrentUser(ud.getUsername())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails ud) {
        productService.delete(id, authService.getCurrentUser(ud.getUsername()));
        return ResponseEntity.ok(new MessageResponse("تم حذف المنتج بنجاح"));
    }
}
