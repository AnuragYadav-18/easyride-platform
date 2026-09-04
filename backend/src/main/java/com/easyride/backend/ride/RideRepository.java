package com.easyride.backend.ride;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
public interface RideRepository extends JpaRepository<Ride,Long>{ Page<Ride> findByBookingUserIdOrderByCreatedAtDesc(Long userId,Pageable pageable); Page<Ride> findByVehicleOwnerIdOrderByCreatedAtDesc(Long ownerId,Pageable pageable); Page<Ride> findAllByOrderByCreatedAtDesc(Pageable pageable); }
