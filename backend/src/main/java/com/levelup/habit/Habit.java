package com.levelup.habit;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.*;

@Entity
@Table(name = "habits")
class Habit {
    enum Type { POSITIVE, NEGATIVE }
    enum FrequencyType { DAILY, CUSTOM, WEEKLY_COUNT, MONTHLY_COUNT }

    @Id @GeneratedValue UUID id;
    String userId;
    String clientId;
    String name;
    @Enumerated(EnumType.STRING) Type type;
    @Enumerated(EnumType.STRING) FrequencyType frequencyType;
    Integer frequencyValue;
    LocalDate createdOn;
    LocalDate streakStart;

    @OneToMany(mappedBy = "habit", cascade = CascadeType.ALL, orphanRemoval = true)
    List<HabitLog> logs = new ArrayList<>();

    // Updates the log for that date, or creates one (one log per day)
    void putLog(LocalDate date, HabitLog.Status status, Integer fulfillment) {
        HabitLog log = logs.stream().filter(l -> l.logDate.equals(date)).findFirst()
                .orElseGet(() -> {
                    HabitLog created = new HabitLog();
                    created.habit = this;
                    created.logDate = date;
                    logs.add(created);
                    return created;
                });
        log.status = status;
        log.fulfillment = fulfillment;
    }
}
