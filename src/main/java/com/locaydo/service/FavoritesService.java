package com.locaydo.service;

import com.locaydo.dto.*;
import com.locaydo.model.*;
import com.locaydo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FavoritesService {

    private final FavoriteProductRepository favProdRepo;
    private final FavoriteSellerRepository favSellerRepo;
    private final ProductRepository productRepo;
    private final SellerProfileRepository sellerRepo;
    private final ProductService productService;
    private final SellerService sellerService;

    @Transactional
    public MessageResponse toggleProduct(Long productId, User user) {
        Product p = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("المنتج غير موجود"));
        if (favProdRepo.existsByUserAndProduct(user, p)) {
            favProdRepo.deleteByUserAndProduct(user, p);
            return new MessageResponse("removed");
        }
        FavoriteProduct fav = new FavoriteProduct();
        fav.setUser(user); fav.setProduct(p);
        favProdRepo.save(fav);
        return new MessageResponse("added");
    }

    public List<ProductResponse> getFavoriteProducts(User user) {
        return favProdRepo.findByUser(user).stream()
                .map(fp -> productService.toDto(fp.getProduct()))
                .collect(Collectors.toList());
    }

    @Transactional
    public MessageResponse toggleSeller(Long sellerId, User user) {
        SellerProfile s = sellerRepo.findById(sellerId)
                .orElseThrow(() -> new RuntimeException("البائع غير موجود"));
        if (favSellerRepo.existsByUserAndSeller(user, s)) {
            favSellerRepo.deleteByUserAndSeller(user, s);
            return new MessageResponse("removed");
        }
        FavoriteSeller fav = new FavoriteSeller();
        fav.setUser(user); fav.setSeller(s);
        favSellerRepo.save(fav);
        return new MessageResponse("added");
    }

    public List<SellerResponse> getFavoriteSellers(User user) {
        return favSellerRepo.findByUser(user).stream()
                .map(fs -> sellerService.toDto(fs.getSeller()))
                .collect(Collectors.toList());
    }
}
