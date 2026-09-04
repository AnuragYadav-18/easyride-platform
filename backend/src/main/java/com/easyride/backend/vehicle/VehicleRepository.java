package com.easyride.backend.vehicle;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    long countByOwnerId(Long ownerId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Vehicle v set v.owner = (select u from User u where u.id = :newOwnerId) where v.owner.id = :oldOwnerId")
    int transferOwnership(@Param("oldOwnerId") Long oldOwnerId, @Param("newOwnerId") Long newOwnerId);
}
