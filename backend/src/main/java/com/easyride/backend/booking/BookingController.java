package com.easyride.backend.booking;

import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService service; private final UserRepository users; private final VehicleRepository vehicles;
    public BookingController(BookingService s,UserRepository u,VehicleRepository v){service=s;users=u;vehicles=v;}

    @GetMapping @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Page<BookingService.BookingResponse>> list(Authentication a,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int size){
        if(page<0||size<1||size>100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid pagination");
        return ResponseEntity.ok(service.list(a.getName(), PageRequest.of(page,size,Sort.by(Sort.Direction.DESC,"createdAt"))));
    }
    @GetMapping("/{id}") @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<BookingService.BookingResponse> get(@PathVariable Long id,Authentication a){return ResponseEntity.ok(service.get(id,a.getName()));}

    public record CreateBookingRequest(Long vehicleId, BookingType type, BigDecimal totalPrice) {}
    @PostMapping @PreAuthorize("hasRole('USER')")
    public ResponseEntity<BookingService.BookingResponse> create(@RequestBody CreateBookingRequest r,Authentication a){
        if(r.vehicleId()==null||r.type()==null||r.totalPrice()==null||r.totalPrice().signum()<0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"vehicleId, type and non-negative totalPrice are required");
        User user=users.findByEmailIgnoreCase(a.getName()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"User not found"));
        Vehicle vehicle=vehicles.findById(r.vehicleId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Vehicle not found"));
        return ResponseEntity.status(HttpStatus.CREATED).body(BookingService.BookingResponse.from(service.create(user,vehicle,r.type(),r.totalPrice())));
    }
    public record TransitionRequest(BookingStatus status) {}
    @PatchMapping("/{id}/status") @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<BookingService.BookingResponse> transition(@PathVariable Long id,@RequestBody TransitionRequest r,Authentication a){
        if(r.status()==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"status is required");
        return ResponseEntity.ok(service.transition(id,r.status(),a.getName()));
    }
}
