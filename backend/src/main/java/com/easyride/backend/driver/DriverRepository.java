package com.easyride.backend.driver;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DriverRepository extends JpaRepository<Driver, Long> {

    long countByOwnerId(Long ownerId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Driver d set d.owner = (select u from User u where u.id = :newOwnerId) where d.owner.id = :oldOwnerId")
    int transferOwnership(@Param("oldOwnerId") Long oldOwnerId, @Param("newOwnerId") Long newOwnerId);
}
