// src/app/features/leads/lead-detail/lead-detail.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { LeadService } from '../../../core/services/lead.service';
import { Lead, MEETING_STATUSES } from '../../../core/models/lead.model';
import { LeadStatusPillComponent } from '../../../shared/lead-status-pill/lead-status-pill.component';

@Component({
  selector:   'app-lead-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule, TranslateModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatDatepickerModule, MatNativeDateModule,
    LeadStatusPillComponent,
  ],
  templateUrl: './lead-detail.component.html',
  styleUrls:   ['./lead-detail.component.scss'],
})
export class LeadDetailComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private router = inject(Router);
  private fb     = inject(FormBuilder);
  private api    = inject(LeadService);
  private snack  = inject(MatSnackBar);
  private i18n   = inject(TranslateService);

  meetingStatuses = MEETING_STATUSES;
  id!: number;
  lead?: Lead;
  showMeetingForm = false;

  meetingForm = this.fb.group({
    meet_date: [null as Date | null, Validators.required],
    status:    ['Planned'],
    remarks:   [''],
  });

  ngOnInit(): void {
    this.id = +this.route.snapshot.paramMap.get('id')!;
    this.reload();
  }

  reload(): void { this.api.get(this.id).subscribe(l => this.lead = l); }
  edit(): void { this.router.navigate(['/leads', this.id, 'edit']); }

  private toIso(d: Date | null | undefined): string | null {
    return d ? new Date(d).toISOString().slice(0, 10) : null;
  }

  saveMeeting(): void {
    if (this.meetingForm.invalid) { this.meetingForm.markAllAsTouched(); return; }
    const v = this.meetingForm.value;
    this.api.addMeeting(this.id, { meet_date: this.toIso(v.meet_date)!, status: v.status as any, remarks: v.remarks }).subscribe({
      next: () => { this.snack.open('✅', '', { duration: 1200 }); this.showMeetingForm = false; this.meetingForm.reset({ status: 'Planned' } as any); this.reload(); },
      error: (e) => this.snack.open(e.error?.message || 'Failed', 'OK', { duration: 3000 }),
    });
  }

  deleteMeeting(mid: number): void {
    if (!confirm(this.i18n.instant('COMMON.CONFIRM_DELETE'))) return;
    this.api.removeMeeting(mid).subscribe(() => this.reload());
  }

  deleteLead(): void {
    if (!confirm(this.i18n.instant('COMMON.CONFIRM_DELETE'))) return;
    this.api.remove(this.id).subscribe(() => this.router.navigate(['/leads']));
  }
}
