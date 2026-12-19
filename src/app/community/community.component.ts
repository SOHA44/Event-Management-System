import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Message, Thread } from '../Interface/message';
import { Connection } from '../Interface/connection';
import { User } from '../model/User';
import { categories } from '../core/categories';
import { AuthService } from '../core/services/auth.service';
import { UserService } from '../core/services/user.service';
import { DiscussionService } from '../core/services/discussion.service';
import { ConnectionService } from '../core/services/connection.service';
import { Event } from '../model/Event';
import { EventService } from '../core/services/event.service';

@Component({
  selector: 'app-community',
  standalone: false,
  templateUrl: './community.component.html',
  styleUrl: './community.component.css',
})
export class CommunityComponent implements OnInit, OnDestroy {
  activeTab: string = 'discussions';
  currentUser: User | null = null;

  // discussions
  topics: string[] = ['General', ...categories];
  selectedTopic: string = 'General';
  topicTitle: string = 'General';
  messages: Message[] = [];
  threads: Thread[] = [];
  events: Event[] = [];
  selectedEventId: string = '';
  activeCategory: string = 'General';
  categoryEvents: Event[] = [];
  replyingTo: Message | null = null;
  messageForm: FormGroup;
  posting: boolean = false;

  // networking
  people: User[] = [];
  filteredPeople: User[] = [];
  connections: Connection[] = [];
  connectedIds: string[] = [];
  incomingIds: string[] = [];
  searchText: string = '';
  roles: string[] = ['All', 'Organizer', 'Attendee'];
  roleFilter: string = 'All';
  connectingId: string = '';

  private authSubscription?: Subscription;
  private messagesSubscription?: Subscription;
  private peopleSubscription?: Subscription;
  private connectionsSubscription?: Subscription;
  private incomingSubscription?: Subscription;
  private eventsSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private discussionService: DiscussionService,
    private connectionService: ConnectionService,
    private eventService: EventService,
    private toast: MessageService
  ) {
    this.messageForm = this.fb.group({
      text: ['', [Validators.required, Validators.maxLength(280), Validators.pattern(/\S/)]],
    });
  }

  ngOnInit() {
    this.loadMessages();

    this.eventsSubscription = this.eventService.getEvents().subscribe((value) => {
      this.events = [...value].sort((a, b) => a.name.localeCompare(b.name));
      this.updateCategoryEvents();
    });

    this.peopleSubscription = this.connectionService.getPeople().subscribe((value) => {
      this.people = value;
      this.applyFilters();
    });

    // who is logged in right now
    this.authSubscription = this.authService.currentUser$.subscribe((firebaseUser) => {
      if (!firebaseUser) {
        this.currentUser = null;
        this.connections = [];
        this.connectedIds = [];
        this.incomingIds = [];
        this.incomingSubscription?.unsubscribe();
        this.connectionsSubscription?.unsubscribe();
        this.applyFilters();
        return;
      }

      this.userService.getUserProfile(firebaseUser.uid).then((profile) => {
        this.currentUser = profile;
        this.loadConnections();
        this.applyFilters();
      });
    });
  }

  ngOnDestroy() {
    this.authSubscription?.unsubscribe();
    this.messagesSubscription?.unsubscribe();
    this.peopleSubscription?.unsubscribe();
    this.connectionsSubscription?.unsubscribe();
    this.incomingSubscription?.unsubscribe();
    this.eventsSubscription?.unsubscribe();
  }

  // ######################## discussions ##########################

  loadMessages() {
    this.messagesSubscription?.unsubscribe();
    this.messagesSubscription = this.discussionService
      .getMessages(this.selectedTopic)
      .subscribe((value) => {
        // oldest first
        this.messages = [...value].sort((a, b) => a.sentAt.localeCompare(b.sentAt));

        // top-level messages, each with its replies
        this.threads = this.messages
          .filter((m) => !m.parentId)
          .map((m) => ({
            message: m,
            replies: this.messages.filter((r) => r.parentId === m.id),
          }));
      });
  }

  selectTopic(topic: string) {
    this.selectedTopic = topic;
    this.topicTitle = topic;
    this.activeCategory = topic;
    this.selectedEventId = '';
    this.updateCategoryEvents();
    this.resetDiscussion();
  }


  selectEvent(event: Event) {
    this.selectedEventId = event.id || '';
    this.selectedTopic = 'event:' + event.id;
    this.topicTitle = event.name;
    this.resetDiscussion();
  }

 
  updateCategoryEvents() {
    this.categoryEvents = this.events.filter((e) => e.category === this.activeCategory);
  }

  resetDiscussion() {
    this.messages = [];
    this.threads = [];
    this.replyingTo = null;
    this.loadMessages();
  }

  startReply(message: Message) {
    this.replyingTo = message;
  }

  cancelReply() {
    this.replyingTo = null;
  }

  onPost() {
    if (!this.currentUser) {
      return;
    }

    const message: Message = {
      topic: this.selectedTopic,
      userId: this.currentUser.uid,
      userName: this.currentUser.fullName,
      text: this.messageForm.value.text.trim(),
      sentAt: new Date().toISOString(),
      parentId: this.replyingTo ? this.replyingTo.id : '',
    };

    this.posting = true;
    this.discussionService.addMessage(message).subscribe({
      next: () => {
        this.posting = false;
        this.replyingTo = null;
        this.messageForm.reset();
      },
      error: () => {
        this.posting = false;
        this.toast.add({
          severity: 'error',
          summary: 'Could not post',
          detail: 'Something went wrong, please try again.',
        });
      },
    });
  }

  // ######################## networking ##########################

  loadConnections() {
    this.connectionsSubscription?.unsubscribe();
    this.incomingSubscription?.unsubscribe();

    if (!this.currentUser) {
      return;
    }

    this.connectionsSubscription = this.connectionService
      .getConnections(this.currentUser.uid)
      .subscribe((value) => {
        this.connections = value;
        this.connectedIds = value.map((c) => c.toId);
      });


    this.incomingSubscription = this.connectionService
      .getIncomingConnections(this.currentUser.uid)
      .subscribe((value) => {
        this.incomingIds = value.map((c) => c.fromId);
        this.applyFilters();
      });
  }


  applyFilters() {
    const search = this.searchText.trim().toLowerCase();

    this.filteredPeople = this.people
      .filter(
        (p) =>
          p.uid !== this.currentUser?.uid &&
          (this.roleFilter === 'All' || p.role === this.roleFilter) &&
          (p.fullName || '').toLowerCase().includes(search)
      )
      .sort(
        (a, b) =>
          Number(this.incomingIds.includes(b.uid)) - Number(this.incomingIds.includes(a.uid))
      );
  }

  onConnect(person: User) {
    if (!this.currentUser || this.connectingId) {
      return;
    }

    this.connectingId = person.uid;
    this.connectionService.connect(this.currentUser.uid, person.uid).subscribe({
      next: () => {
        this.connectingId = '';
        this.toast.add({
          severity: 'success',
          summary: 'Connected',
          detail: 'You are now connected with ' + person.fullName + '.',
        });
      },
      error: () => {
        this.connectingId = '';
        this.toast.add({
          severity: 'error',
          summary: 'Could not connect',
          detail: 'Something went wrong, please try again.',
        });
      },
    });
  }

  onDisconnect(person: User) {
    const connection = this.connections.find((c) => c.toId === person.uid);

    if (connection) {
      this.connectionService.disconnect(connection.id!).subscribe();
    }
  }

    // ######################## trackBy ##########################

  trackByThread(index: number, thread: Thread): string | undefined {
    return thread.message.id;
  }

  trackByMessage(index: number, message: Message): string | undefined {
    return message.id;
  }

  trackByEvent(index: number, event: Event): string {
    return event.id;
  }

  trackByPerson(index: number, person: User): string {
    return person.uid;
  }
}