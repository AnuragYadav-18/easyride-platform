package com.easyride.backend.driver;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    long countByOwnerId(Long ownerId);
    List<Driver> findByOwnerIdOrderByIdAsc(Long ownerId);
    Optional<Driver> findByPhone(String phone);
    Optional<Driver> findByLicenseNumberIgnoreCase(String licenseNumber);
    Optional<Driver> findFirstByOwnerIdAndAvailableTrueOrderByIdAsc(Long ownerId);
    @Modifying(flushAutomatically=true)
    @Query(value="UPDATE drivers SET owner_id=:newOwnerId, updated_at=CURRENT_TIMESTAMP WHERE owner_id=:oldOwnerId",nativeQuery=true)
    int transferOwnership(@Param("oldOwnerId")Long oldOwnerId,@Param("newOwnerId")Long newOwnerId);
}
