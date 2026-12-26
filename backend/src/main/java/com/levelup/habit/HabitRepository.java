package com.levelup.habit;

import java.util.*;
import org.springframework.data.jpa.repository.*;

// Every query is scoped by user, so users can't touch each other's data
interface HabitRepository extends JpaRepository<Habit, UUID> {

    @EntityGraph(attributePaths = "logs") // loads logs in the same query
    List<Habit> findByUserIdOrderByCreatedOn(String userId);

    Optional<Habit> findByIdAndUserId(UUID id, String userId);

    boolean existsByUserIdAndClientId(String userId, String clientId);
}
