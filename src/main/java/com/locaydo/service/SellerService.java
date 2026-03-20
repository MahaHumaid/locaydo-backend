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
public class SellerService {

    private final SellerProfileRepository sellerRepo;
    private final ProductRepository productRepo;
    private final RatingRepository ratingRepo;

    @Transactional
    public SellerResponse createProfile(SellerRequest req, User user) {
        if (sellerRepo.existsByUser(user))
            throw new RuntimeException("لديك ملف بائع بالفعل");
        SellerProfile s = new SellerProfile();
        s.setFullName(req.getFullName());
        s.setContactNumber(req.getContactNumber());
        s.setProfileImageUrl(req.getProfileImageUrl());
        s.setUser(user);
        return toDto(sellerRepo.save(s));
    }

    @Transactional
    public SellerResponse updateProfile(SellerRequest req, User user) {
        SellerProfile s = sellerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("ملف البائع غير موجود"));
        s.setFullName(req.getFullName());
        s.setContactNumber(req.getContactNumber());
        if (req.getProfileImageUrl() != null) s.setProfileImageUrl(req.getProfileImageUrl());
        return toDto(sellerRepo.save(s));
    }

    public SellerResponse getById(Long id) {
        return toDto(sellerRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("البائع غير موجود")));
    }

    public SellerResponse getMyProfile(User user) {
        return toDto(sellerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("ملف البائع غير موجود")));
    }

    public List<SellerResponse> getAll() {
        return sellerRepo.findAllByOrderByAverageRatingDesc()
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<SellerResponse> search(String name) {
        return sellerRepo.searchByName(name)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    /** تقييم البائع — يُحفظ في قاعدة البيانات، إذا قيّم مسبقاً يُحدّث */
    @Transactional
    public SellerResponse rateSeller(Long sellerId, Integer stars, User user) {
        if (stars < 1 || stars > 5)
            throw new RuntimeException("التقييم يجب أن يكون بين 1 و 5");
        SellerProfile seller = sellerRepo.findById(sellerId)
                .orElseThrow(() -> new RuntimeException("البائع غير موجود"));
        if (seller.getUser().getId().equals(user.getId()))
            throw new RuntimeException("لا يمكنك تقييم نفسك");

        Rating rating = ratingRepo.findByUserAndSeller(user, seller).orElse(new Rating());
        rating.setUser(user);
        rating.setSeller(seller);
        rating.setStars(stars);
        ratingRepo.save(rating);

        Double avg = ratingRepo.calculateAverageRating(seller);
        long total = ratingRepo.countBySeller(seller);
        seller.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        seller.setTotalRatings((int) total);
        return toDto(sellerRepo.save(seller));
    }

    public SellerResponse toDto(SellerProfile s) {
        SellerResponse r = new SellerResponse();
        r.setId(s.getId());
        r.setFullName(s.getFullName());
        r.setContactNumber(s.getContactNumber());
        r.setProfileImageUrl(s.getProfileImageUrl());
        r.setAverageRating(s.getAverageRating());
        r.setTotalRatings(s.getTotalRatings());
        if (s.getUser() != null) {
            r.setUserId(s.getUser().getId());
            r.setUsername(s.getUser().getUsername());
        }
        long avail = productRepo.countBySellerAndStatus(s, Product.ProductStatus.AVAILABLE);
        long sold  = productRepo.countBySellerAndStatus(s, Product.ProductStatus.SOLD);
        r.setAvailableProducts((int) avail);
        r.setTotalProducts((int)(avail + sold));
        return r;
    }
}
