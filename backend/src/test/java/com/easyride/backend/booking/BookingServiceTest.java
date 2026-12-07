package com.easyride.backend.booking;

import com.easyride.backend.notification.NotificationService;
import com.easyride.backend.user.*;
import com.easyride.backend.vehicle.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {
    @Mock BookingRepository bookings;
    @Mock UserRepository users;
    @Mock VehicleRepository vehicles;
    @Mock NotificationService notifications;

    @Test
    void directPendingToOngoingIsRejected() {
        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);
        when(user.getRole()).thenReturn(Role.USER);
        when(users.findByEmailIgnoreCase("u@example.com")).thenReturn(Optional.of(user));

        Booking booking = mock(Booking.class);
        when(booking.getStatus()).thenReturn(BookingStatus.PENDING);
        when(booking.getUser()).thenReturn(user);
        when(bookings.findById(1L)).thenReturn(Optional.of(booking));

        BookingService service = new BookingService(bookings, users, vehicles, notifications);

        assertThatThrownBy(() -> service.transition(1L, BookingStatus.ONGOING, "u@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Invalid booking status transition");
        verify(bookings, never()).save(any());
        verifyNoInteractions(notifications);
    }
}
