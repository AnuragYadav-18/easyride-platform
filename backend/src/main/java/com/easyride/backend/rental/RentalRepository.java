package com.easyride.backend.rental;
import org.springframework.data.domain.*;import org.springframework.data.jpa.repository.JpaRepository;import java.time.Instant;
public interface RentalRepository extends JpaRepository<Rental,Long>{Page<Rental> findByBookingUserIdOrderByStartDateDesc(Long userId,Pageable p);Page<Rental> findByVehicleOwnerIdOrderByStartDateDesc(Long ownerId,Pageable p);Page<Rental> findAllByOrderByStartDateDesc(Pageable p);boolean existsByVehicleIdAndStartDateLessThanAndEndDateGreaterThan(Long vehicleId,Instant endDate,Instant startDate);}
