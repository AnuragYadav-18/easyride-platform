package com.easyride.backend.booking;

import com.easyride.backend.driver.Driver;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.EnumSet;
import java.util.Set;

@Service
public class BookingService {
    private final BookingRepository bookings; private final UserRepository users; private final VehicleRepository vehicles;
    public BookingService(BookingRepository b, UserRepository u, VehicleRepository v){bookings=b;users=u;vehicles=v;}

    @Transactional(readOnly=true)
    public Page<BookingResponse> list(String email, Pageable pageable){
        User actor=actor(email); Page<Booking> page;
        if(actor.getRole()==Role.USER) page=bookings.findByUserIdOrderByCreatedAtDesc(actor.getId(),pageable);
        else if(actor.getRole()==Role.MID_ADMIN) page=bookings.findByVehicleOwnerIdOrderByCreatedAtDesc(actor.getId(),pageable);
        else if(actor.getRole()==Role.SUPER_ADMIN) page=bookings.findAllByOrderByCreatedAtDesc(pageable);
        else throw forbidden();
        return page.map(BookingResponse::from);
    }

    @Transactional(readOnly=true)
    public BookingResponse get(Long id,String email){ Booking b=find(id); authorize(b,actor(email)); return BookingResponse.from(b); }

    @Transactional
    public Booking create(User user, Vehicle vehicle, BookingType type, BigDecimal price){
        if(!vehicle.isAvailable()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Vehicle is not available");
        Booking b=new Booking(); b.setUser(user);b.setVehicle(vehicle);b.setType(type);b.setTotalPrice(price.max(BigDecimal.ZERO));b.setStatus(BookingStatus.PENDING);return bookings.save(b);
    }

    @Transactional
    public BookingResponse transition(Long id, BookingStatus next, String email){
        Booking b=find(id); User actor=actor(email); authorize(b,actor);
        if(!allowed(b.getStatus()).contains(next)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Invalid booking status transition: "+b.getStatus()+" -> "+next);
        if(actor.getRole()==Role.USER && next!=BookingStatus.CANCELLED) throw forbidden();
        b.setStatus(next);b.touch();return BookingResponse.from(bookings.save(b));
    }

    private Set<BookingStatus> allowed(BookingStatus s){ return switch(s){case PENDING->EnumSet.of(BookingStatus.CONFIRMED,BookingStatus.CANCELLED,BookingStatus.REJECTED);case CONFIRMED->EnumSet.of(BookingStatus.ONGOING,BookingStatus.CANCELLED);case ONGOING->EnumSet.of(BookingStatus.COMPLETED);default->EnumSet.noneOf(BookingStatus.class);}; }
    private void authorize(Booking b,User a){ if(a.getRole()==Role.USER&&!b.getUser().getId().equals(a.getId()))throw forbidden(); if(a.getRole()==Role.MID_ADMIN&&!b.getVehicle().getOwner().getId().equals(a.getId()))throw forbidden(); if(a.getRole()!=Role.USER&&a.getRole()!=Role.MID_ADMIN&&a.getRole()!=Role.SUPER_ADMIN)throw forbidden(); }
    private User actor(String email){return users.findByEmailIgnoreCase(email.trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Authenticated user not found"));}
    private Booking find(Long id){return bookings.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Booking not found"));}
    private ResponseStatusException forbidden(){return new ResponseStatusException(HttpStatus.FORBIDDEN,"Booking access denied");}

    public record BookingResponse(Long id,Long userId,Long vehicleId,Long driverId,String type,String status,BigDecimal totalPrice,java.time.Instant createdAt,java.time.Instant updatedAt){static BookingResponse from(Booking b){return new BookingResponse(b.getId(),b.getUser().getId(),b.getVehicle().getId(),b.getDriver()==null?null:b.getDriver().getId(),b.getType().name(),b.getStatus().name(),b.getTotalPrice(),b.getCreatedAt(),b.getUpdatedAt());}}
}
