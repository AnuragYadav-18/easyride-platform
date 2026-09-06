package com.easyride.backend.notification;
import org.springframework.data.domain.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepository extends JpaRepository<Notification,Long>{Page<Notification> findByUserIdOrderByCreatedAtDesc(Long userId,Pageable p);long countByUserIdAndReadFalse(Long userId);}
