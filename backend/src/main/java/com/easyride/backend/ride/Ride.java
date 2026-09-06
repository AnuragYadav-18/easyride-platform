package com.easyride.backend.ride;

import com.easyride.backend.booking.Booking;
import com.easyride.backend.driver.Driver;
import com.easyride.backend.vehicle.Vehicle;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity @Table(name="rides",indexes={@Index(name="idx_rides_booking",columnList="booking_id"),@Index(name="idx_rides_status",columnList="status")})
public class Ride {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @OneToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="booking_id",nullable=false,unique=true) private Booking booking;
 @Column(nullable=false,length=500) private String pickup;
 @Column(nullable=false,length=500) private String destination;
 @Column(nullable=false) private double distanceKm;
 @Column(nullable=false) private int durationMinutes;
 @Column(nullable=false,precision=12,scale=2) private BigDecimal fare=BigDecimal.ZERO;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="driver_id") private Driver driver;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="vehicle_id",nullable=false) private Vehicle vehicle;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private RideStatus status=RideStatus.REQUESTED;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 public Long getId(){return id;} public Booking getBooking(){return booking;} public void setBooking(Booking v){booking=v;} public String getPickup(){return pickup;} public void setPickup(String v){pickup=v;} public String getDestination(){return destination;} public void setDestination(String v){destination=v;} public double getDistanceKm(){return distanceKm;} public void setDistanceKm(double v){distanceKm=v;} public int getDurationMinutes(){return durationMinutes;} public void setDurationMinutes(int v){durationMinutes=v;} public BigDecimal getFare(){return fare;} public void setFare(BigDecimal v){fare=v;} public Driver getDriver(){return driver;} public void setDriver(Driver v){driver=v;} public Vehicle getVehicle(){return vehicle;} public void setVehicle(Vehicle v){vehicle=v;} public RideStatus getStatus(){return status;} public void setStatus(RideStatus v){status=v;} public Instant getCreatedAt(){return createdAt;}
}
