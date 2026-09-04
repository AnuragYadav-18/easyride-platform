package com.easyride.backend.ownership;

import com.easyride.backend.driver.Driver;
import com.easyride.backend.driver.DriverRepository;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import com.easyride.backend.vehicle.VehicleStatus;
import com.easyride.backend.vehicle.VehicleType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class OwnershipTransferRepositoryTest {

    @Autowired
    private UserRepository users;

    @Autowired
    private VehicleRepository vehicles;

    @Autowired
    private DriverRepository drivers;

    @Test
    void transfersVehiclesAndDriversToNewOwner() {
        User midAdmin = user("midadmin@example.com", "9000000001", Role.MID_ADMIN);
        User superAdmin = user("superadmin@example.com", "9000000002", Role.SUPER_ADMIN);
        users.saveAllAndFlush(java.util.List.of(midAdmin, superAdmin));

        Vehicle vehicle = new Vehicle();
        vehicle.setOwner(midAdmin);
        vehicle.setName("Toyota");
        vehicle.setModel("Innova");
        vehicle.setModelYear(2025);
        vehicle.setCategory("SUV");
        vehicle.setFuel("Diesel");
        vehicle.setSeats(7);
        vehicle.setTransmission("Automatic");
        vehicle.setRegistrationNumber("KA01AB1234");
        vehicle.setVehicleType(VehicleType.RIDE);
        vehicle.setStatus(VehicleStatus.PENDING);
        vehicles.saveAndFlush(vehicle);

        Driver driver = new Driver();
        driver.setOwner(midAdmin);
        driver.setName("Test Driver");
        driver.setPhone("9000000003");
        driver.setLicenseNumber("DL-TEST-0001");
        drivers.saveAndFlush(driver);

        assertThat(vehicles.transferOwnership(midAdmin.getId(), superAdmin.getId())).isEqualTo(1);
        assertThat(drivers.transferOwnership(midAdmin.getId(), superAdmin.getId())).isEqualTo(1);

        vehicles.flush();
        drivers.flush();
        users.flush();

        Vehicle transferredVehicle = vehicles.findById(vehicle.getId()).orElseThrow();
        Driver transferredDriver = drivers.findById(driver.getId()).orElseThrow();

        assertThat(transferredVehicle.getOwner().getId()).isEqualTo(superAdmin.getId());
        assertThat(transferredDriver.getOwner().getId()).isEqualTo(superAdmin.getId());
        assertThat(vehicles.countByOwnerId(midAdmin.getId())).isZero();
        assertThat(drivers.countByOwnerId(midAdmin.getId())).isZero();
    }

    private User user(String email, String phone, Role role) {
        User user = new User();
        user.setName(role.name());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash("encoded-password");
        user.setRole(role);
        return user;
    }
}
