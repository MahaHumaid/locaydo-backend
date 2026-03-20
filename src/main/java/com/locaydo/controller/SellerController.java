package com.locaydo.controller;

import com.locaydo.dto.*;
import com.locaydo.service.AuthService;
import com.locaydo.service.SellerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sellers")
@RequiredArgsConstructor
public class SellerController {

    private final SellerService sellerService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<SellerResponse>> getAll() {
        return ResponseEntity.ok(sellerService.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<List<SellerResponse>> search(@RequestParam String name) {
        return ResponseEntity.ok(sellerService.search(name));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SellerResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(sellerService.getById(id));
    }

    @GetMapping("/me")
    public ResponseEntity<SellerResponse> getMyProfile(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(sellerService.getMyProfile(authService.getCurrentUser(ud.getUsername())));
    }

    @PostMapping
    public ResponseEntity<SellerResponse> create(
            @Valid @RequestBody SellerRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(sellerService.createProfile(req, authService.getCurrentUser(ud.getUsername())));
    }

    @PutMapping("/me")
    public ResponseEntity<SellerResponse> update(
            @Valid @RequestBody SellerRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(sellerService.updateProfile(req, authService.getCurrentUser(ud.getUsername())));
    }

    @PostMapping("/{id}/rate")
    public ResponseEntity<SellerResponse> rate(
            @PathVariable Long id,
            @Valid @RequestBody RateRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(
                sellerService.rateSeller(id, req.getStars(), authService.getCurrentUser(ud.getUsername())));
    }
}
