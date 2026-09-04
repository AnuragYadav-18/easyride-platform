package com.easyride.backend.vehicle;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    long countByOwnerId(Long ownerId);

    @Modifying(flushAutomatically = true)
    @Query(value = "UPDATE vehicles SET owner_id = :newOwnerId, updated_at = CURRENT_TIMESTAMP WHERE owner_id = :oldOwnerId", nativeQuery = true)
    int transferOwnership(@Param("oldOwnerId") Long oldOwnerId, @Param("newOwnerId") Long newOwnerId);
}
