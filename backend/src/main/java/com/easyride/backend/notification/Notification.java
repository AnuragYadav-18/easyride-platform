package com.easyride.backend.notification;
import com.easyride.backend.user.User;import jakarta.persistence.*;import java.time.Instant;
@Entity @Table(name="notifications",indexes={@Index(name="idx_notifications_user_read",columnList="user_id,is_read"),@Index(name="idx_notifications_created",columnList="created_at")}) public class Notification{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;@ManyToOne(fetch=FetchType.LAZY,optional=false)@JoinColumn(name="user_id",nullable=false)private User user;@Column(nullable=false,length=40)private String type;@Column(nullable=false,length=1000)private String message;@Column(name="is_read",nullable=false)private boolean read=false;@Column(nullable=false,updatable=false)private Instant createdAt=Instant.now();
 public Long getId(){return id;}public User getUser(){return user;}public void setUser(User v){user=v;}public String getType(){return type;}public void setType(String v){type=v;}public String getMessage(){return message;}public void setMessage(String v){message=v;}public boolean isRead(){return read;}public void setRead(boolean v){read=v;}public Instant getCreatedAt(){return createdAt;}
}
