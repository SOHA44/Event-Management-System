import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Campaign } from '../../Interface/campaign';
import { categories } from '../../core/categories';
import { CampaignService } from '../../core/services/campaign.service';

@Component({
  selector: 'app-campaigns',
  standalone: false,
  templateUrl: './campaigns.component.html',
  styleUrl: './campaigns.component.css',
})
export class CampaignsComponent implements OnInit, OnDestroy {
  campaignForm: FormGroup;
  categories: string[] = categories;
  campaigns: Campaign[] = [];
  sending: boolean = false;
  private subscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private campaignService: CampaignService,
    private messageService: MessageService
  ) {
    this.campaignForm = this.fb.group({
      category: ['', [Validators.required]],
      subject: ['', [Validators.required, Validators.minLength(3)]],
      body: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit() {
    this.subscription = this.campaignService.getCampaigns().subscribe((value) => {
      // newest first
      this.campaigns = [...value].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  onSend() {
    const campaign: Campaign = {
      category: this.campaignForm.value.category,
      subject: this.campaignForm.value.subject,
      body: this.campaignForm.value.body,
      sentAt: new Date().toISOString(),
    };

    this.sending = true;
    this.campaignService.addCampaign(campaign).subscribe({
      next: () => {
        this.sending = false;
        this.campaignForm.reset();
        this.messageService.add({
          severity: 'success',
          summary: 'Campaign sent',
          detail: 'Everyone interested in ' + campaign.category + ' will get your email.',
        });
      },
      error: () => {
        this.sending = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Could not send',
          detail: 'Something went wrong, please try again.',
        });
      },
    });
  }

  onDelete(campaign: Campaign) {
    this.campaignService.deleteCampaign(campaign.id!).subscribe();
  }
}