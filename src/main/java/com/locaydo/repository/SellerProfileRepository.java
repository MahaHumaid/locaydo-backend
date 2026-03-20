package com.locaydo.repository;

import com.locaydo.model.SellerProfile;
import com.locaydo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long> {
    Optional<SellerProfile> findByUser(User user);
    boolean existsByUser(User user);

    @Query("SELECT s FROM SellerProfile s WHERE LOWER(s.fullName) LIKE LOWER(CONCAT('%',:name,'%'))")
    List<SellerProfile> searchByName(@Param("name") String name);

    List<SellerProfile> findAllByOrderByAverageRatingDesc();
}
