package com.levelup.habit;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "habit_logs")
class HabitLog {
    enum Status { COMPLETED, BROKEN }

    @Id @GeneratedValue UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "habit_id")
    Habit habit;
    LocalDate logDate;
    @Enumerated(EnumType.STRING) Status status;
    Integer fulfillment;
}
