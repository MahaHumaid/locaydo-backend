package com.locaydo.repository;

import com.locaydo.model.Rating;
import com.locaydo.model.SellerProfile;
import com.locaydo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByUserAndSeller(User user, SellerProfile seller);

    @Query("SELECT AVG(r.stars) FROM Rating r WHERE r.seller = :seller")
    Double calculateAverageRating(@Param("seller") SellerProfile seller);

    long countBySeller(SellerProfile seller);
}
