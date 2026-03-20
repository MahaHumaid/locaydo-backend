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
@Transactional(readOnly = true)   // ← كل الـ read methods تشتغل داخل transaction
public class ProductService {

    private final ProductRepository productRepo;
    private final SellerProfileRepository sellerRepo;

    @Transactional
    public ProductResponse create(ProductRequest req, User user) {
        SellerProfile seller = sellerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("يجب إنشاء ملف البائع أولاً قبل إضافة المنتجات"));
        Product p = new Product();
        map(req, p);
        p.setSeller(seller);
        return toDto(productRepo.save(p));
    }

    public ProductResponse getById(Long id) {
        return toDto(productRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("المنتج غير موجود")));
    }

    public List<ProductResponse> getLatest() {
        return productRepo.findByStatusOrderByCreatedAtDesc(Product.ProductStatus.AVAILABLE)
                .stream().limit(20).map(this::toDto).collect(Collectors.toList());
    }

    public List<ProductResponse> getByCategory(String category, String location) {
        Product.Category cat = Product.Category.valueOf(category.toUpperCase());
        List<Product> list = (location != null && !location.isBlank())
                ? productRepo.findByCategoryAndLocation(cat, location)
                : productRepo.findByCategoryAndStatusOrderByCreatedAtDesc(cat, Product.ProductStatus.AVAILABLE);
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<ProductResponse> search(String keyword, String location) {
        List<Product> list = (location != null && !location.isBlank())
                ? productRepo.searchByKeywordAndLocation(keyword, location)
                : productRepo.searchByKeyword(keyword);
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<ProductResponse> getBySeller(Long sellerId) {
        SellerProfile seller = sellerRepo.findById(sellerId)
                .orElseThrow(() -> new RuntimeException("البائع غير موجود"));
        return productRepo.findBySellerOrderByCreatedAtDesc(seller)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<ProductResponse> getMine(User user) {
        var sellerOpt = sellerRepo.findByUser(user);
        if (sellerOpt.isEmpty())
            throw new RuntimeException("يجب إنشاء ملف البائع أولاً");
        return productRepo.findBySellerOrderByCreatedAtDesc(sellerOpt.get())
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req, User user) {
        Product p = owned(id, user);
        map(req, p);
        return toDto(productRepo.save(p));
    }

    @Transactional
    public ProductResponse updateStatus(Long id, Product.ProductStatus status, User user) {
        Product p = owned(id, user);
        p.setStatus(status);
        return toDto(productRepo.save(p));
    }

    @Transactional
    public void delete(Long id, User user) {
        productRepo.delete(owned(id, user));
    }

    private Product owned(Long id, User user) {
        Product p = productRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("المنتج غير موجود"));
        SellerProfile s = sellerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("ملف البائع غير موجود"));
        if (!p.getSeller().getId().equals(s.getId()))
            throw new RuntimeException("غير مصرح لك بتعديل هذا المنتج");
        return p;
    }

    private void map(ProductRequest req, Product p) {
        p.setName(req.getName());
        p.setDescription(req.getDescription());
        p.setPrice(req.getPrice());
        p.setCategory(req.getCategory());
        p.setCondition(req.getCondition());
        p.setPaymentMethod(req.getPaymentMethod());
        p.setLocation(req.getLocation());
        p.setImageUrls(req.getImageUrls());
    }

    public ProductResponse toDto(Product p) {
        ProductResponse r = new ProductResponse();
        r.setId(p.getId());
        r.setName(p.getName());
        r.setDescription(p.getDescription());
        r.setPrice(p.getPrice());
        r.setCategory(p.getCategory());
        r.setCondition(p.getCondition());
        r.setStatus(p.getStatus());
        r.setPaymentMethod(p.getPaymentMethod());
        r.setLocation(p.getLocation());
        r.setImageUrls(p.getImageUrls());
        r.setCreatedAt(p.getCreatedAt());
        if (p.getSeller() != null) {
            r.setSellerId(p.getSeller().getId());
            r.setSellerName(p.getSeller().getFullName());
            r.setSellerContact(p.getSeller().getContactNumber());
            r.setSellerImageUrl(p.getSeller().getProfileImageUrl());
            r.setSellerRating(p.getSeller().getAverageRating());
            r.setSellerTotalRatings(p.getSeller().getTotalRatings());
        }
        return r;
    }
}
