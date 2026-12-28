package com.levelup.habit;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;

// The JSON shapes going in and out of the API
class HabitDtos {

    record HabitRequest(
            @NotBlank @Size(max = 100) String name,
            @NotNull Habit.Type type,
            @NotNull Habit.FrequencyType frequencyType,
            @Min(1) @Max(31) Integer frequencyValue,
            @NotNull LocalDate date) {} // user's local date

    record LogRequest(@NotNull @Min(1) @Max(3) Integer fulfillment) {}

    record RelapseRequest(@NotNull LocalDate date) {}

    record ImportLog(@NotNull LocalDate date, @NotNull HabitLog.Status status,
                     @Min(1) @Max(3) Integer fulfillment) {}

    record ImportHabit(@NotBlank @Size(max = 64) String clientId,
                       @NotNull @Valid HabitRequest habit,
                       @NotNull LocalDate streakStart,
                       @NotNull List<@Valid ImportLog> logs) {}

    record ImportRequest(@NotNull List<@Valid ImportHabit> habits) {}

    record LogResponse(LocalDate date, HabitLog.Status status, Integer fulfillment) {}

    record HabitResponse(UUID id, String name, Habit.Type type,
                         Habit.FrequencyType frequencyType, Integer frequencyValue,
                         LocalDate createdOn, LocalDate streakStart,
                         List<LogResponse> logs) {

        static HabitResponse from(Habit h) {
            return new HabitResponse(h.id, h.name, h.type, h.frequencyType,
                    h.frequencyValue, h.createdOn, h.streakStart,
                    h.logs.stream()
                            .map(l -> new LogResponse(l.logDate, l.status, l.fulfillment))
                            .toList());
        }
    }
}
