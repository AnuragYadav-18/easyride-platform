package com.easyride.backend.booking;

import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService service;
    public BookingController(BookingService service){this.service=service;}
    @GetMapping @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Page<BookingService.BookingResponse>> list(Authentication a,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int size){
        if(page<0||size<1||size>100)throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid pagination");
        return ResponseEntity.ok(service.list(a.getName(),PageRequest.of(page,size,Sort.by(Sort.Direction.DESC,"createdAt"))));
    }
    @GetMapping("/{id}") @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<BookingService.BookingResponse> get(@PathVariable Long id,Authentication a){return ResponseEntity.ok(service.get(id,a.getName()));}
    public record TransitionRequest(BookingStatus status){}
    @PatchMapping("/{id}/status") @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public ResponseEntity<BookingService.BookingResponse> transition(@PathVariable Long id,@RequestBody TransitionRequest r,Authentication a){
        if(r.status()==null)throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"status is required");
        return ResponseEntity.ok(service.transition(id,r.status(),a.getName()));
    }
}
