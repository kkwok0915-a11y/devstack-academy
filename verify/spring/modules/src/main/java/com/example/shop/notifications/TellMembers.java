package com.example.shop.notifications;
import com.example.shop.lists.ItemAdded;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
@Component class TellMembers { @EventListener void on(ItemAdded event) {} }
