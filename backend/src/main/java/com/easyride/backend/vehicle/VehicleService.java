package com.easyride.backend.vehicle;

import com.easyride.backend.notification.NotificationService;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import static com.easyride.backend.vehicle.VehicleDtos.*;

@Service public class VehicleService {
 private final VehicleRepository vehicles; private final UserRepository users; private final NotificationService notifications;
 public VehicleService(VehicleRepository vehicles,UserRepository users,NotificationService notifications){this.vehicles=vehicles;this.users=users;this.notifications=notifications;}
 @Transactional(readOnly=true) public List<VehicleResponse> list(String email,boolean all){User actor=actor(email);if(all&&actor.getRole()==Role.SUPER_ADMIN)return vehicles.findAll().stream().map(VehicleResponse::from).toList();return vehicles.findAll().stream().filter(v->v.getOwner().getId().equals(actor.getId())).map(VehicleResponse::from).toList();}
 @Transactional(readOnly=true) public VehicleResponse get(Long id,String email){Vehicle v=find(id);authorize(v,actor(email));return VehicleResponse.from(v);}
 @Transactional public VehicleResponse create(CreateVehicleRequest r,String email){User owner=requireAdmin(actor(email));String reg=normalizeRegistration(r.registrationNumber());if(vehicles.findByRegistrationNumberIgnoreCase(reg).isPresent())throw new ResponseStatusException(HttpStatus.CONFLICT,"Registration number is already in use");Vehicle v=new Vehicle();apply(v,r);v.setRegistrationNumber(reg);v.setOwner(owner);v.setStatus(VehicleStatus.PENDING);v.setAvailable(false);return VehicleResponse.from(vehicles.save(v));}
 @Transactional public VehicleResponse update(Long id,UpdateVehicleRequest r,String email){Vehicle v=find(id);authorize(v,actor(email));String reg=normalizeRegistration(r.registrationNumber());vehicles.findByRegistrationNumberIgnoreCase(reg).ifPresent(x->{if(!x.getId().equals(id))throw new ResponseStatusException(HttpStatus.CONFLICT,"Registration number is already in use");});apply(v,r);v.setRegistrationNumber(reg);v.touch();return VehicleResponse.from(vehicles.save(v));}
 @Transactional public VehicleResponse updateStatus(Long id,VehicleStatus status,String email){Vehicle v=find(id);User a=actor(email);if(a.getRole()!=Role.SUPER_ADMIN)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only Super Admin can change vehicle status");v.setStatus(status);v.setAvailable(status==VehicleStatus.APPROVED);v.touch();Vehicle saved=vehicles.save(v);notifications.create(v.getOwner().getId(),"VEHICLE_STATUS","Vehicle "+v.getRegistrationNumber()+" was "+status.name().toLowerCase()+".");return VehicleResponse.from(saved);}
 @Transactional public VehicleResponse updateAvailability(Long id,boolean available,String email){Vehicle v=find(id);authorize(v,actor(email));if(available&&v.getStatus()!=VehicleStatus.APPROVED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Only approved vehicles can be available");v.setAvailable(available);v.touch();return VehicleResponse.from(vehicles.save(v));}
 @Transactional public void delete(Long id,String email){Vehicle v=find(id);authorize(v,actor(email));vehicles.delete(v);}
 private User requireAdmin(User a){if(a.getRole()!=Role.MID_ADMIN&&a.getRole()!=Role.SUPER_ADMIN)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Vehicle management requires admin access");return a;}private void authorize(Vehicle v,User a){if(a.getRole()!=Role.SUPER_ADMIN&&!v.getOwner().getId().equals(a.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You do not own this vehicle");}private User actor(String e){return users.findByEmailIgnoreCase(e.trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Authenticated user not found"));}private Vehicle find(Long id){return vehicles.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Vehicle not found"));}private String normalizeRegistration(String v){return v.trim().toUpperCase();}
 private void apply(Vehicle v,CreateVehicleRequest r){v.setName(r.name().trim());v.setModel(r.model().trim());v.setModelYear(r.modelYear());v.setCategory(r.category().trim());v.setFuel(r.fuel().trim());v.setSeats(r.seats());v.setTransmission(r.transmission().trim());v.setBaseFare(r.baseFare());v.setPerKm(r.perKm());v.setPricePerDay(r.pricePerDay());v.setPricePerHour(r.pricePerHour());v.setFeatures(r.features());v.setVehicleType(r.vehicleType());v.setBadge(r.badge());v.setImageUrl(r.imageUrl());}
 private void apply(Vehicle v,UpdateVehicleRequest r){v.setName(r.name().trim());v.setModel(r.model().trim());v.setModelYear(r.modelYear());v.setCategory(r.category().trim());v.setFuel(r.fuel().trim());v.setSeats(r.seats());v.setTransmission(r.transmission().trim());v.setBaseFare(r.baseFare());v.setPerKm(r.perKm());v.setPricePerDay(r.pricePerDay());v.setPricePerHour(r.pricePerHour());v.setFeatures(r.features());v.setVehicleType(r.vehicleType());v.setBadge(r.badge());v.setImageUrl(r.imageUrl());}
}
