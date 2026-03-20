package com.locaydo.repository;

import com.locaydo.model.Product;
import com.locaydo.model.SellerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findBySellerOrderByCreatedAtDesc(SellerProfile seller);
    List<Product> findBySellerAndStatus(SellerProfile seller, Product.ProductStatus status);
    List<Product> findByCategoryAndStatusOrderByCreatedAtDesc(Product.Category cat, Product.ProductStatus status);
    List<Product> findByStatusOrderByCreatedAtDesc(Product.ProductStatus status);

    @Query("SELECT p FROM Product p WHERE p.status='AVAILABLE' AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%',:kw,'%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%',:kw,'%')))")
    List<Product> searchByKeyword(@Param("kw") String kw);

    @Query("SELECT p FROM Product p WHERE p.status='AVAILABLE' AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%',:kw,'%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%',:kw,'%'))) " +
           "AND LOWER(p.location) LIKE LOWER(CONCAT('%',:loc,'%'))")
    List<Product> searchByKeywordAndLocation(@Param("kw") String kw, @Param("loc") String loc);

    @Query("SELECT p FROM Product p WHERE p.category=:cat AND p.status='AVAILABLE' " +
           "AND LOWER(p.location) LIKE LOWER(CONCAT('%',:loc,'%')) ORDER BY p.createdAt DESC")
    List<Product> findByCategoryAndLocation(@Param("cat") Product.Category cat, @Param("loc") String loc);

    long countBySellerAndStatus(SellerProfile seller, Product.ProductStatus status);
}
