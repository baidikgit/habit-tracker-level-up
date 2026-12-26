package com.levelup.habit;

import com.levelup.habit.HabitDtos.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional // changes to loaded entities are saved automatically
class HabitService {

    private final HabitRepository habits;

    HabitService(HabitRepository habits) {
        this.habits = habits;
    }

    List<HabitResponse> list(String userId) {
        return habits.findByUserIdOrderByCreatedOn(userId).stream()
                .map(HabitResponse::from).toList();
    }

    HabitResponse create(String userId, HabitRequest request) {
        return HabitResponse.from(habits.save(newHabit(userId, request)));
    }

    // Name and frequency can change; type and start date can't
    HabitResponse update(String userId, UUID id, HabitRequest request) {
        Habit habit = find(userId, id);
        apply(habit, request);
        return HabitResponse.from(habit);
    }

    void delete(String userId, UUID id) {
        habits.delete(find(userId, id));
    }

    HabitResponse log(String userId, UUID id, LocalDate date, int fulfillment) {
        rejectFuture(date);
        Habit habit = find(userId, id);
        habit.putLog(date, HabitLog.Status.COMPLETED, fulfillment);
        return HabitResponse.from(habit);
    }

    HabitResponse relapse(String userId, UUID id, LocalDate date) {
        rejectFuture(date);
        Habit habit = find(userId, id);
        if (habit.type != Habit.Type.NEGATIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not a break habit");
        }
        habit.streakStart = date;
        habit.putLog(date, HabitLog.Status.BROKEN, null);
        return HabitResponse.from(habit);
    }

    // Safe to retry: habits already imported are skipped
    void importHabits(String userId, ImportRequest request) {
        for (ImportHabit item : request.habits()) {
            if (habits.existsByUserIdAndClientId(userId, item.clientId())) continue;

            Habit habit = newHabit(userId, item.habit());
            habit.clientId = item.clientId();
            habit.streakStart = item.streakStart();
            item.logs().forEach(l -> habit.putLog(l.date(), l.status(), l.fulfillment()));
            habits.save(habit);
        }
    }

    private Habit newHabit(String userId, HabitRequest request) {
        rejectFuture(request.date());
        Habit habit = new Habit();
        habit.userId = userId;
        habit.type = request.type();
        habit.createdOn = request.date();
        habit.streakStart = request.date();
        apply(habit, request);
        return habit;
    }

    private void apply(Habit habit, HabitRequest request) {
        boolean isDaily = habit.type == Habit.Type.NEGATIVE
                || request.frequencyType() == Habit.FrequencyType.DAILY;
        if (!isDaily && request.frequencyValue() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "frequencyValue required");
        }
        habit.name = request.name().trim();
        habit.frequencyType = isDaily ? Habit.FrequencyType.DAILY : request.frequencyType();
        habit.frequencyValue = isDaily ? null : request.frequencyValue();
    }

    // 404 (not 403) so other users' ids aren't revealed
    private Habit find(String userId, UUID id) {
        return habits.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // One day of slack for timezones ahead of the server
    private void rejectFuture(LocalDate date) {
        if (date.isAfter(LocalDate.now().plusDays(1))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date is in the future");
        }
    }
}
