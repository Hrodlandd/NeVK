package com.lab11.NEVK.repository;

import java.util.Optional;

import com.lab11.NEVK.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    java.util.List<User> findAllByOrderByFirstNameAscLastNameAsc();

    @Query("""
            select u from User u
            where lower(u.firstName) like lower(concat('%', :query, '%'))
               or lower(u.lastName) like lower(concat('%', :query, '%'))
               or lower(concat(u.firstName, ' ', u.lastName)) like lower(concat('%', :query, '%'))
               or lower(concat(u.lastName, ' ', u.firstName)) like lower(concat('%', :query, '%'))
            """)
    java.util.List<User> searchByName(@Param("query") String query);
}
