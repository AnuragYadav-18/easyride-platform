package com.easyride.backend.vehicle;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    long countByOwnerId(Long ownerId);

    @Query("select v.status as status, count(v) as count from Vehicle v group by v.status")
    List<StatusCount> countGroupedByStatus();

    @Query("select v.status as status, count(v) as count from Vehicle v where v.owner.id = :ownerId group by v.status")
    List<StatusCount> countGroupedByStatusForOwner(@Param("ownerId") Long ownerId);

    List<Vehicle> findTop5ByOwnerIdOrderByUpdatedAtDesc(Long ownerId);

    List<Vehicle> findTop5ByStatusOrderByUpdatedAtDesc(VehicleStatus status);

    List<Vehicle> findByStatusAndAvailableTrueOrderByUpdatedAtDesc(VehicleStatus status);

    List<Vehicle> findByOwnerIdOrderByUpdatedAtDesc(Long ownerId);

    Optional<Vehicle> findByRegistrationNumberIgnoreCase(String registrationNumber);

    @Modifying(flushAutomatically = true)
    @Query(value = "UPDATE vehicles SET owner_id = :newOwnerId, updated_at = CURRENT_TIMESTAMP WHERE owner_id = :oldOwnerId", nativeQuery = true)
    int transferOwnership(@Param("oldOwnerId") Long oldOwnerId, @Param("newOwnerId") Long newOwnerId);

    interface StatusCount {
        VehicleStatus getStatus();
        long getCount();
    }
}
