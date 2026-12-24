package com.example.shopping;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

// An item in the JSON of the contract
record ItemDto(UUID id, long listId, String name, boolean done, Instant createdAt) {

  // The contract asks for whole seconds, and the database has more digits.
  ItemDto {
    createdAt = createdAt.truncatedTo(ChronoUnit.SECONDS);
  }
}
