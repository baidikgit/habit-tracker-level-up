package com.levelup.habit;

import com.levelup.habit.HabitDtos.*;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

// jwt.getSubject() is the Clerk user id, taken from the verified token
@RestController
@RequestMapping("/api")
class HabitController {

    private final HabitService service;

    HabitController(HabitService service) {
        this.service = service;
    }

    @GetMapping("/habits")
    List<HabitResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return service.list(jwt.getSubject());
    }

    @PostMapping("/habits")
    @ResponseStatus(HttpStatus.CREATED)
    HabitResponse create(@AuthenticationPrincipal Jwt jwt,
                         @Valid @RequestBody HabitRequest request) {
        return service.create(jwt.getSubject(), request);
    }

    @PatchMapping("/habits/{id}") // send the full request body
    HabitResponse update(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                         @Valid @RequestBody HabitRequest request) {
        return service.update(jwt.getSubject(), id, request);
    }

    @DeleteMapping("/habits/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        service.delete(jwt.getSubject(), id);
    }

    @PutMapping("/habits/{id}/logs/{date}")
    HabitResponse log(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                      @PathVariable LocalDate date, @Valid @RequestBody LogRequest request) {
        return service.log(jwt.getSubject(), id, date, request.fulfillment());
    }

    @PostMapping("/habits/{id}/relapse")
    HabitResponse relapse(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                          @Valid @RequestBody RelapseRequest request) {
        return service.relapse(jwt.getSubject(), id, request.date());
    }

    @PostMapping("/import")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void importHabits(@AuthenticationPrincipal Jwt jwt,
                      @Valid @RequestBody ImportRequest request) {
        service.importHabits(jwt.getSubject(), request);
    }
}
