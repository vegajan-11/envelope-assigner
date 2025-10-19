import { Component, OnInit, ViewChild } from '@angular/core';
import { RfidService } from '../services/rfid/rfid-service';
import { IonInput } from '@ionic/angular';
import { MemberService, Member } from '../services/member/member-service';
import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EnvelopeAssignmentService } from '../services/envelope-assignment-service';
import { NgZone } from '@angular/core';
import {
  personCircleOutline,
  mailOpenOutline,
  close,
  checkmark,
} from 'ionicons/icons';
import { addIcons } from 'ionicons';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule],
})
export class HomePage implements OnInit {
  @ViewChild('memberInput', { static: false }) memberInput!: IonInput;
  @ViewChild('envelopeInput', { static: false }) envelopeInput!: IonInput;

  step: 'member' | 'envelope' | 'success' | 'error' = 'member';
  memberCode = '';
  envelopeCode = '';
  searchQuery = '';
  searchResults: any[] = [];
  currentMember: any = null;
  errorMessage = '';

  constructor(
    private memberService: MemberService,
    private rfidService: RfidService,
    private envelopeService: EnvelopeAssignmentService
  ) {
    addIcons({ personCircleOutline, mailOpenOutline, checkmark, close });
  }

  async ngOnInit() {
    await this.memberService.init();
    await this.rfidService.init();
    await this.envelopeService.init();
  }

  ionViewDidEnter() {
    this.focusInput(this.memberInput);
  }

  // 🔹 Safe focus helper
  private async focusInput(input: IonInput) {
    // wait a short time so the ion-input is fully rendered
    await new Promise((resolve) => setTimeout(resolve, 50));
    input.setFocus();
  }

  // 🔹 Handle member scan
  onMemberScan(code: string) {
    if (!code) return;
    const rfidDoc = this.rfidService.getByCode(code.trim());
    if (!rfidDoc) {
      this.showError('RFID not found');
      return;
    }

    this.currentMember = this.memberService.getById(rfidDoc.memberId);
    if (!this.currentMember) {
      this.showError('Member not found');
      return;
    }

    this.step = 'envelope';
    this.focusInput(this.envelopeInput); // focus envelope input
  }

  // 🔹 Handle envelope scan
  async onEnvelopeScan(code: string) {
     if (!code) return;
    if (!this.currentMember) {
      this.showError('No member selected');
      return;
    }

    try {
      const rfidDoc = this.rfidService.getByCode(this.memberCode);
      await this.envelopeService.assignEnvelope(
        this.currentMember._id,
        rfidDoc?.code || '',
        code.trim()
      );
      this.step = 'success';
    } catch (err: any) {
      this.showError(err.message || 'Failed to assign envelope');
    }

    // reset after short delay
    setTimeout(() => this.reset(), 2000);
  }

  // 🔹 Show error
  showError(msg: string) {
    this.errorMessage = msg;
    this.step = 'error';
    setTimeout(() => this.reset(), 2000);
  }

  // 🔹 Reset page to member scan
  reset() {
    this.currentMember = null;
    this.memberCode = '';
    this.envelopeCode = '';
    this.searchResults = [];
    this.errorMessage = '';
    this.step = 'member';
    this.focusInput(this.memberInput); // focus member input
  }

  // Optional: search by name
  onSearchName(query: string) {
    this.searchResults = this.memberService.searchByName(query);
  }

  selectMember(member: any) {
    this.currentMember = member;
    this.step = 'envelope';
    this.focusInput(this.envelopeInput);
  }
}
