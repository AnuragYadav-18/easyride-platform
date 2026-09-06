package com.easyride.backend.booking;

import com.easyride.backend.driver.Driver;
import com.easyride.backend.user.User;
import com.easyride.backend.vehicle.Vehicle;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name="bookings", indexes={
        @Index(name="idx_bookings_user", columnList="user_id"),
        @Index(name="idx_bookings_vehicle", columnList="vehicle_id"),
        @Index(name="idx_bookings_status", columnList="status")
})
public class Booking {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="user_id", nullable=false) private User user;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="vehicle_id", nullable=false) private Vehicle vehicle;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="driver_id") private Driver driver;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=20) private BookingType type;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=20) private BookingStatus status=BookingStatus.PENDING;
    @Column(nullable=false, precision=12, scale=2) private BigDecimal totalPrice=BigDecimal.ZERO;
    @Column(nullable=false, updatable=false) private Instant createdAt=Instant.now();
    @Column(nullable=false) private Instant updatedAt=Instant.now();
    public Long getId(){return id;} public User getUser(){return user;} public void setUser(User v){user=v;}
    public Vehicle getVehicle(){return vehicle;} public void setVehicle(Vehicle v){vehicle=v;} public Driver getDriver(){return driver;} public void setDriver(Driver v){driver=v;}
    public BookingType getType(){return type;} public void setType(BookingType v){type=v;} public BookingStatus getStatus(){return status;} public void setStatus(BookingStatus v){status=v;}
    public BigDecimal getTotalPrice(){return totalPrice;} public void setTotalPrice(BigDecimal v){totalPrice=v;} public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;} public void touch(){updatedAt=Instant.now();}
}
