package com.lab11.NEVK.repository;

import com.lab11.NEVK.entity.Friendship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    @Query("""
            select f from Friendship f
            where (f.requester.id = :firstId and f.addressee.id = :secondId)
               or (f.requester.id = :secondId and f.addressee.id = :firstId)
            """)
    Optional<Friendship> findBetweenUsers(@Param("firstId") Long firstId, @Param("secondId") Long secondId);

    List<Friendship> findByAddresseeIdAndStatusOrderByCreatedAtDesc(Long addresseeId, Friendship.Status status);

    List<Friendship> findByRequesterIdAndStatusOrderByCreatedAtDesc(Long requesterId, Friendship.Status status);

    @Query("""
            select f from Friendship f
            where f.status = :status
              and (f.requester.id = :userId or f.addressee.id = :userId)
            """)
    List<Friendship> findForUserWithStatus(
            @Param("userId") Long userId,
            @Param("status") Friendship.Status status
    );
}
