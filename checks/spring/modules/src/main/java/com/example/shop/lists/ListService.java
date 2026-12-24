package com.example.shop.lists;
import com.example.shop.lists.internal.ListRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
@Service public class ListService {
  private final ListRepository lists; private final ApplicationEventPublisher events;
  ListService(ListRepository lists, ApplicationEventPublisher events) { this.lists = lists; this.events = events; }
  public void add(long listId, String name) { lists.save(name); events.publishEvent(new ItemAdded(listId, name)); }
}
