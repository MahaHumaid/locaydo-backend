package com.locaydo.controller;

import com.locaydo.dto.*;
import com.locaydo.service.AuthService;
import com.locaydo.service.FavoritesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoritesController {

    private final FavoritesService favoritesService;
    private final AuthService authService;

    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getFavProducts(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(favoritesService.getFavoriteProducts(authService.getCurrentUser(ud.getUsername())));
    }

    @PostMapping("/products/{id}")
    public ResponseEntity<MessageResponse> toggleProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(favoritesService.toggleProduct(id, authService.getCurrentUser(ud.getUsername())));
    }

    @GetMapping("/sellers")
    public ResponseEntity<List<SellerResponse>> getFavSellers(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(favoritesService.getFavoriteSellers(authService.getCurrentUser(ud.getUsername())));
    }

    @PostMapping("/sellers/{id}")
    public ResponseEntity<MessageResponse> toggleSeller(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(favoritesService.toggleSeller(id, authService.getCurrentUser(ud.getUsername())));
    }
}
