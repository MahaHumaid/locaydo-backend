package com.locaydo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity @Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Category category;

    @Enumerated(EnumType.STRING) @Column(name = "product_condition", nullable = false)
    private ProductCondition condition;

    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private ProductStatus status = ProductStatus.AVAILABLE;

    @Enumerated(EnumType.STRING) @Column(name = "payment_method", nullable = false)
    private PaymentMethod paymentMethod;

    @Column(nullable = false, length = 100)
    private String location;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_images", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "image_url", length = 500)
    private List<String> imageUrls;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seller_id", nullable = false)
    @JsonIgnore
    private SellerProfile seller;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL) @JsonIgnore
    private List<FavoriteProduct> favoritedBy;

    @PreUpdate
    protected void onUpdate() { this.updatedAt = LocalDateTime.now(); }

    public enum Category {
        ELECTRONICS, CLOTHING, FURNITURE, REAL_ESTATE,
        HANDICRAFTS, FOOD, BOOKS, VEHICLES, SERVICES, DONATIONS, OTHER
    }

    public enum ProductCondition { NEW, USED_LIKE_NEW, USED_GOOD, USED_ACCEPTABLE }
    public enum ProductStatus { AVAILABLE, SOLD }
    public enum PaymentMethod { CASH, BANK_TRANSFER, BOTH }
}
