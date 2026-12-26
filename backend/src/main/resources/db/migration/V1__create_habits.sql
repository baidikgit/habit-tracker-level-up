CREATE TABLE habits (
    id              UUID PRIMARY KEY,
    user_id         VARCHAR(64)  NOT NULL,
    client_id       VARCHAR(64),            -- browser id, set only for imports
    name            VARCHAR(100) NOT NULL,
    type            VARCHAR(10)  NOT NULL,
    frequency_type  VARCHAR(20)  NOT NULL,
    frequency_value INTEGER,
    created_on      DATE         NOT NULL,
    streak_start    DATE         NOT NULL,
    UNIQUE (user_id, client_id)
);
CREATE INDEX idx_habits_user ON habits (user_id);

CREATE TABLE habit_logs (
    id          UUID PRIMARY KEY,
    habit_id    UUID        NOT NULL REFERENCES habits (id) ON DELETE CASCADE,
    log_date    DATE        NOT NULL,
    status      VARCHAR(10) NOT NULL,
    fulfillment INTEGER CHECK (fulfillment BETWEEN 1 AND 3),
    UNIQUE (habit_id, log_date)
);
