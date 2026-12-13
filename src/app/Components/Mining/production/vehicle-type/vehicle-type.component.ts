import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GlobalDataModule } from 'src/app/Shared/global-data/global-data.module';
import { NotificationService } from 'src/app/Shared/service/notification.service';
import { environment } from 'src/environments/environment.development';

@Component({
  selector: 'app-vehicle-type',
  templateUrl: './vehicle-type.component.html',
  styleUrls: ['./vehicle-type.component.scss']
})
export class VehicleTypeComponent implements OnInit {
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private global = inject(GlobalDataModule)
  private msg = inject(NotificationService);

  API = `${environment.mainApi + this.global.miningLink}`;

  /** Replace with the logged-in user's id from your auth/session service. */
  userId = this.global.getUserID();

  editingId: number | null = null;
  saving = false;

  items: any = [];
  filter = '';

  model: any = this.emptyModel();

  /** Rows shown in the table, narrowed by the search box. */
  get filtered(): any[] {
    const q = this.filter.trim().toLowerCase();
    if (!q) return this.items;
    return this.items.filter((r) =>
      [r.VehicleTypeTitle, r.VtDesc, r.Royalty, r.Lease, r.Excise]
        .some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<any>(`${this.API}GetVehicleType`).subscribe({
      next: (res) => {
        this.items = Array.isArray(res) ? res : (res?.data ?? res?.result ?? []);
      },
      error: (e) => {
        this.msg.WarnNotify('Could not load vehicle types');
        console.log(e);
      }
    });
  }

  save() {
    if (!this.validate()) return;

    const m = this.model;
    const body = {
      VehicleTypeTitle: m.VehicleTypeTitle.trim(),
      VtDesc: (m.VtDesc ?? '').trim(),
      Royalty: Number(m.Royalty),
      Lease: Number(m.Lease),
      Excise: Number(m.Excise),
      UserID: this.userId
    };

    if (this.editingId === null) {
      console.log(body);
      this.saving = true;
      this.http.post(`${this.API}InsertVehicleType`, body).subscribe({
        next: (Response:any) => {
          this.done(Response.msg);
        },
        error: (e) => {
          this.msg.WarnNotify(e.error.msg);
          console.log(e);
        }
      });
      return;
    }

    // Update needs the PIN
    const id = this.editingId;
    this.askPin().subscribe((pin) => {
      if (!pin) return;
      this.saving = true;
      this.http.post(`${this.API}UpdateVehicleType`, { VehicleTypeID: id, ...body, PinCode: pin }).subscribe({
        next: (Response:any) => {
          this.done(Response.msg);
        },
        error: (e) => {
          console.log(e);
          this.msg.WarnNotify(e.error.msg);
        }
      });
    });
  }

  edit(row: any) {
    this.editingId = row.vehicleTypeID;
    this.model = {
      VehicleTypeTitle: row.vehicleTypeTitle,
      Royalty: row.royalty,
      Lease: row.lease,
      Excise: row.excise,
      VtDesc: row.vtDesc ?? ''
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(row: any) {
    this.askPin().subscribe((pin) => {
      if (!pin) return;
      this.http
        .post(`${this.API}DeleteVehicleType`, { VehicleTypeID: row.vehicleTypeID, UserID: this.userId, PinCode: pin })
        .subscribe({
          next: (Response:any) => {
            if (this.editingId === row.VehicleTypeID) this.cancel();
            this.msg.SuccessNotify(Response.msg);
            this.load();
          },
          error: (e) => {
            console.log(e);
            this.msg.WarnNotify(e.error.msg);
            
          }
        });
    });
  }

  cancel() {
    this.editingId = null;
    this.model = this.emptyModel();
  }

  trackById(_: number, r: any) {
    return r.VehicleTypeID;
  }

  /* ---------- helpers ---------- */
  private emptyModel() {
    return { VehicleTypeTitle: '', Royalty: null, Lease: null, Excise: null, VtDesc: '' };
  }
  /** Checks only the required fields (description is optional). */
  private validate(): boolean {
    const m = this.model;
    if (!m.VehicleTypeTitle?.trim()) return this.invalid('Enter vehicle type title');
    if (this.badNumber(m.Royalty)) return this.invalid('Enter a valid royalty (0 or more)');
    if (this.badNumber(m.Lease)) return this.invalid('Enter a valid lease (0 or more)');
    if (this.badNumber(m.Excise)) return this.invalid('Enter a valid excise (0 or more)');
    return true;
  }
  private badNumber(v: any) {
    return v === null || v === undefined || v === '' || isNaN(Number(v)) || Number(v) < 0;
  }
  private invalid(text: string) {
    this.msg.WarnNotify(text);
    return false;
  }
  private askPin() {
    const ref = this.global.openPinCode();
    return ref;
  }
  private done(text: string) {
    this.saving = false;
    this.msg.SuccessNotify(text);
    this.cancel();
    this.load();
  }
 
}
