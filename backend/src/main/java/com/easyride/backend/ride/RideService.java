package com.easyride.backend.ride;

import com.easyride.backend.booking.*;
import com.easyride.backend.driver.*;
import com.easyride.backend.user.*;
import com.easyride.backend.vehicle.*;
import com.easyride.backend.pricing.PricingService;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;

@Service public class RideService {
 private final RideRepository rides; private final BookingService bookings; private final UserRepository users; private final VehicleRepository vehicles; private final DriverRepository drivers; private final PricingService pricing;
 public RideService(RideRepository r,BookingService b,UserRepository u,VehicleRepository v,DriverRepository d,PricingService p){rides=r;bookings=b;users=u;vehicles=v;drivers=d;pricing=p;}
 @Transactional public RideResponse request(String email,Request r){
  User user=actor(email); Vehicle v=vehicles.findById(r.vehicleId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Vehicle not found"));
  if(!v.isAvailable()||v.getVehicleType()!=VehicleType.RIDE)throw new ResponseStatusException(HttpStatus.CONFLICT,"Vehicle is unavailable for rides");
  if(r.distanceKm()<=0)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Distance must be positive");
  BigDecimal fare=pricing.rideFare(v,r.distanceKm()); Booking b=bookings.create(user,v,BookingType.RIDE,fare);
  Ride ride=new Ride();ride.setBooking(b);ride.setVehicle(v);ride.setPickup(r.pickup().trim());ride.setDestination(r.destination().trim());ride.setDistanceKm(r.distanceKm());ride.setDurationMinutes(Math.max(1,r.durationMinutes()));ride.setFare(fare);
  Driver d=drivers.findFirstByOwnerIdAndAvailableTrueOrderByIdAsc(v.getOwner().getId()).orElse(null); if(d!=null){d.setAvailable(false);d.touch();drivers.save(d);ride.setDriver(d);ride.setStatus(RideStatus.CONFIRMED);b.setDriver(d);b.setStatus(BookingStatus.CONFIRMED);} return response(rides.save(ride));
 }
 @Transactional public RideResponse transition(Long id,RideStatus next,String email){Ride ride=rides.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Ride not found"));User a=actor(email);if(a.getRole()==Role.USER&&!ride.getBooking().getUser().getId().equals(a.getId()))throw forbidden();if(a.getRole()==Role.MID_ADMIN&&!ride.getVehicle().getOwner().getId().equals(a.getId()))throw forbidden();if(a.getRole()!=Role.USER&&a.getRole()!=Role.MID_ADMIN&&a.getRole()!=Role.SUPER_ADMIN)throw forbidden();if(!valid(ride.getStatus(),next))throw new ResponseStatusException(HttpStatus.CONFLICT,"Invalid ride transition");ride.setStatus(next);if(next==RideStatus.COMPLETED||next==RideStatus.CANCELLED){if(ride.getDriver()!=null){ride.getDriver().setAvailable(true);ride.getDriver().touch();drivers.save(ride.getDriver());}ride.getBooking().setStatus(next==RideStatus.COMPLETED?BookingStatus.COMPLETED:BookingStatus.CANCELLED);ride.getBooking().touch();}else if(next==RideStatus.ONGOING)ride.getBooking().setStatus(BookingStatus.ONGOING);else if(next==RideStatus.CONFIRMED)ride.getBooking().setStatus(BookingStatus.CONFIRMED);return response(rides.save(ride));}
 @Transactional(readOnly=true) public Page<RideResponse> list(String email,Pageable p){User a=actor(email);if(a.getRole()==Role.USER)return rides.findByBookingUserIdOrderByCreatedAtDesc(a.getId(),p).map(this::response);if(a.getRole()==Role.MID_ADMIN)return rides.findByVehicleOwnerIdOrderByCreatedAtDesc(a.getId(),p).map(this::response);if(a.getRole()==Role.SUPER_ADMIN)return rides.findAllByOrderByCreatedAtDesc(p).map(this::response);throw forbidden();}
 private boolean valid(RideStatus s,RideStatus n){return switch(s){case REQUESTED->n==RideStatus.CONFIRMED||n==RideStatus.CANCELLED;case CONFIRMED->n==RideStatus.ONGOING||n==RideStatus.CANCELLED;case ONGOING->n==RideStatus.COMPLETED;default->false;};}
 private RideResponse response(Ride r){return new RideResponse(r.getId(),r.getBooking().getId(),r.getVehicle().getId(),r.getDriver()==null?null:r.getDriver().getId(),r.getPickup(),r.getDestination(),r.getDistanceKm(),r.getDurationMinutes(),r.getFare(),r.getStatus().name(),r.getCreatedAt());}
 private User actor(String e){return users.findByEmailIgnoreCase(e.trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Authenticated user not found"));} private ResponseStatusException forbidden(){return new ResponseStatusException(HttpStatus.FORBIDDEN,"Ride access denied");}
 public record Request(Long vehicleId,String pickup,String destination,double distanceKm,int durationMinutes){} public record RideResponse(Long id,Long bookingId,Long vehicleId,Long driverId,String pickup,String destination,double distanceKm,int durationMinutes,BigDecimal fare,String status,java.time.Instant createdAt){}
}
