import { Component } from '@angular/core';
import { TicketsOverviewComponent } from "./tickets-overview/tickets-overview.component";

@Component({
  selector: 'app-dashboard',
  imports: [TicketsOverviewComponent],
  templateUrl: './dashboard.page.html',

})
export class DashboardComponent {

}
