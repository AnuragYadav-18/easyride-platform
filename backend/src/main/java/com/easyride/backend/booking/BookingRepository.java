package com.easyride.backend.booking;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<Booking> findByVehicleOwnerIdOrderByCreatedAtDesc(Long ownerId, Pageable pageable);
    Page<Booking> findAllByOrderByCreatedAtDesc(Pageable pageable);

    long countByVehicleOwnerId(Long ownerId);

    @Query("select coalesce(sum(b.totalPrice), 0) from Booking b where b.vehicle.owner.id = :ownerId and b.status not in (com.easyride.backend.booking.BookingStatus.CANCELLED, com.easyride.backend.booking.BookingStatus.REJECTED)")
    BigDecimal sumRevenueByVehicleOwnerId(@Param("ownerId") Long ownerId);

    @Query("select coalesce(sum(b.totalPrice), 0) from Booking b where b.status not in (com.easyride.backend.booking.BookingStatus.CANCELLED, com.easyride.backend.booking.BookingStatus.REJECTED)")
    BigDecimal sumRevenue();
}
