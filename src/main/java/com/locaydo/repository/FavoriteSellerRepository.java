package com.locaydo.repository;

import com.locaydo.model.FavoriteSeller;
import com.locaydo.model.SellerProfile;
import com.locaydo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FavoriteSellerRepository extends JpaRepository<FavoriteSeller, Long> {
    List<FavoriteSeller> findByUser(User user);
    boolean existsByUserAndSeller(User user, SellerProfile seller);
    void deleteByUserAndSeller(User user, SellerProfile seller);
}
