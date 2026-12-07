package com.lab11.NEVK.repository;

import com.lab11.NEVK.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    @Query("""
            select m from Message m
            where (m.sender.id = :firstId and m.receiver.id = :secondId)
               or (m.sender.id = :secondId and m.receiver.id = :firstId)
            order by m.createdAt asc, m.id asc
            """)
    List<Message> findConversation(
            @Param("firstId") Long firstId,
            @Param("secondId") Long secondId
    );

    @Query("""
            select m from Message m
            where m.sender.id = :userId or m.receiver.id = :userId
            order by m.createdAt desc, m.id desc
            """)
    List<Message> findAllForUser(@Param("userId") Long userId);
}
