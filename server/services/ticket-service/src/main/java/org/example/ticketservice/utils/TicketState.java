package org.example.ticketservice.utils;

import org.example.ticketservice.enums.TicketStatus;

public class TicketState {
    public static boolean canTransition(TicketStatus from,TicketStatus to,String role){
        return switch (from){
            case OPEN -> switch (to){
                case IN_PROGRESS, CLOSED -> role.equals("ADMIN");
                default -> false;
            };
            case IN_PROGRESS -> switch (to){
                case RESOLVED -> role.equals("AGENT") || role.equals("ADMIN");
                default -> false;
            };
            case RESOLVED -> switch (to){
                case CLOSED -> role.equals("ADMIN") || role.equals("USER");
                case IN_PROGRESS -> role.equals("USER") || role.equals("ADMIN");
                default -> false;
            };
            case CLOSED -> false;
        };
    }
}
