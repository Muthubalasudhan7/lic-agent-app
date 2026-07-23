// src/app/features/customers/policy-card/policy-card.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CustomerService } from '../../../core/services/customer.service';
import { AuthService } from '../../../core/services/auth.service';
import { Customer } from '../../../core/models/customer.model';

@Component({
  selector:   'app-policy-card',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule, MatButtonModule, MatIconModule],
  templateUrl: './policy-card.component.html',
  styleUrls:   ['./policy-card.component.scss'],
})
export class PolicyCardComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api   = inject(CustomerService);

  agent = inject(AuthService).getUser();
  customer?: Customer;
  today = new Date();

  ngOnInit(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.api.get(id).subscribe(c => this.customer = c);
  }

  print(): void { window.print(); }
}
