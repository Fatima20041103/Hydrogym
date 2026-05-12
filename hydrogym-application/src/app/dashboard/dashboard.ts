import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api';

const ANTHROPIC_KEY = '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';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  activePage = 'dashboard';
  username = localStorage.getItem('username') || 'User';
  userInfo: any = null;

  // Timer
  seconds = 90;
  running = false;
  inputH = 0; inputM = 1; inputS = 30;
  private timerInterval: any;

  // AI Chat
  messages: { role: string; content: string }[] = [
    { role: 'assistant', content: "Hey! I'm your AI fitness coach 💪 Ask me anything about workouts, nutrition, or your fitness goals!" }
  ];
  chatInput = '';
  loading = false;
  private shouldScroll = false;

  quickQuestions = [
    'What should I eat before workout?',
    'How many rest days per week?',
    'Best exercises for my goal?',
    'How to improve my sleep?',
  ];

  // Programmes
  selectedProgramme: number | null = null;
  programmes = [
    { name: 'Push Day', desc: 'Chest, Shoulders, Triceps', icon: '💪', exercises: [
      {name:'Bench Press',sets:4,reps:8,kg:80},{name:'Overhead Press',sets:3,reps:10,kg:50},
      {name:'Lateral Raises',sets:4,reps:15,kg:10},{name:'Tricep Pushdown',sets:3,reps:12,kg:30},
      {name:'Chest Fly',sets:3,reps:12,kg:15},{name:'Dips',sets:3,reps:10,kg:0}]},
    { name: 'Pull Day', desc: 'Back, Biceps', icon: '🏋️', exercises: [
      {name:'Pull Ups',sets:4,reps:8,kg:0},{name:'Barbell Row',sets:4,reps:10,kg:60},
      {name:'Lat Pulldown',sets:3,reps:12,kg:50},{name:'Bicep Curl',sets:3,reps:12,kg:15},
      {name:'Face Pull',sets:3,reps:15,kg:20}]},
    { name: 'Legs Day', desc: 'Quads, Hamstrings, Calves', icon: '🦵', exercises: [
      {name:'Squat',sets:4,reps:8,kg:100},{name:'Romanian Deadlift',sets:3,reps:10,kg:80},
      {name:'Leg Press',sets:3,reps:12,kg:120},{name:'Leg Curl',sets:3,reps:12,kg:40},
      {name:'Calf Raises',sets:4,reps:15,kg:60},{name:'Lunges',sets:3,reps:10,kg:20}]},
    { name: 'Full Body', desc: 'All muscle groups', icon: '🔥', exercises: [
      {name:'Deadlift',sets:3,reps:5,kg:120},{name:'Bench Press',sets:3,reps:8,kg:80},
      {name:'Pull Ups',sets:3,reps:8,kg:0},{name:'Squat',sets:3,reps:10,kg:90},
      {name:'Overhead Press',sets:3,reps:10,kg:45},{name:'Barbell Row',sets:3,reps:10,kg:60}]}
  ];
  workoutSession: any[] = [];

  // Workout List (Dashboard Home)
  todayExercises = [
    {name:'Bench Press', meta:'4 sets × 8 reps — 80 kg', status:'next'},
    {name:'Overhead Press', meta:'3 sets × 10 reps — 50 kg', status:'pending'},
    {name:'Lateral Raises', meta:'4 sets × 15 reps — 10 kg', status:'pending'},
    {name:'Tricep Pushdown', meta:'3 sets × 12 reps — 30 kg', status:'pending'},
  ];

  // Strength Progress
  lifts = [
    {name:'Bench Press', current:0, goal:100, color:'#39ff14'},
    {name:'Squat', current:0, goal:140, color:'#00cfff'},
    {name:'Deadlift', current:0, goal:160, color:'#ffaa00'},
  ];
  editingLift: number | null = null;
  editLiftVal = 0;

  // Challenges
  weeklyChalls: any = {
    0:{name:'Sunday Recovery',tasks:['20 min stretching','30 deep breaths','10 min meditation']},
    1:{name:'Monday Push',tasks:['30 push-ups','20 dips','1km run']},
    2:{name:'Tuesday Legs',tasks:['50 squats','20 lunges each leg','2km walk']},
    3:{name:'Wednesday Pull',tasks:['15 pull-ups','30 sit-ups','Plank 1 min']},
    4:{name:'Thursday Cardio',tasks:['3km run','50 jumping jacks','20 burpees']},
    5:{name:'Friday Full Body',tasks:['20 push-ups','30 squats','10 pull-ups']},
    6:{name:'Saturday HIIT',tasks:['4 rounds: 10 burpees','20 mountain climbers','30 sec rest']},
  };
  today = new Date().getDay();
  challengeTasks: {text:string;done:boolean}[] = [];
  dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  // Weekly bars
  weeklyBars = [
    {day:'Mo',h:40,active:true},{day:'Tu',h:65,active:true},{day:'We',h:20,active:false},
    {day:'Th',h:55,active:true},{day:'Fr',h:70,active:true},{day:'Sa',h:30,active:true},{day:'Su',h:0,active:false}
  ];

  constructor(private api: ApiService, public router: Router) {}

  ngOnInit() {
    this.api.get('/api/auth/me').subscribe({
      next: (res: any) => {
        this.userInfo = res;
        localStorage.setItem('weight', res.weight);
        localStorage.setItem('height', res.height);
        localStorage.setItem('goal', res.goal);
        this.lifts = this.lifts.map(l => ({ ...l, current: l.current === 0 ? Math.round(res.weight * 0.8) : l.current }));
      },
      error: () => {}
    });

    const ch = this.weeklyChalls[this.today];
    this.challengeTasks = ch.tasks.map((t: string) => ({ text: t, done: false }));
  }

  ngOnDestroy() { clearInterval(this.timerInterval); }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.messagesEnd) {
      this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
      this.shouldScroll = false;
    }
  }

  // Timer
  formatTime(s: number): string {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${this.pad(h)}:${this.pad(m)}:${this.pad(sec)}`;
    return `${this.pad(m)}:${this.pad(sec)}`;
  }
  pad(n: number) { return n < 10 ? '0' + n : '' + n; }
  toggleTimer() {
    this.running = !this.running;
    if (this.running) {
      this.timerInterval = setInterval(() => {
        if (this.seconds <= 0) { this.running = false; clearInterval(this.timerInterval); return; }
        this.seconds--;
      }, 1000);
    } else { clearInterval(this.timerInterval); }
  }
  resetTimer() { clearInterval(this.timerInterval); this.running = false; this.seconds = 0; }
  setTimer() {
    const total = (this.inputH * 3600) + (this.inputM * 60) + this.inputS;
    if (total > 0) { clearInterval(this.timerInterval); this.running = false; this.seconds = total; }
  }

  // Greet
  getDayGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  // Logout
  handleLogout() { localStorage.clear(); this.router.navigate(['/login']); }

  // Today exercises
  handleExerciseClick(i: number) {
    if (this.todayExercises[i].status !== 'next') return;
    this.todayExercises[i].status = 'done';
    const next = this.todayExercises.findIndex(e => e.status === 'pending');
    if (next !== -1) this.todayExercises[next].status = 'next';
  }
  get allTodayDone() { return this.todayExercises.every(e => e.status === 'done'); }

  // Strength lifts
  editLift(i: number) { this.editingLift = i; this.editLiftVal = this.lifts[i].current; }
  saveLift(i: number) { this.lifts[i].current = Number(this.editLiftVal); this.editingLift = null; }
  cancelLift() { this.editingLift = null; }
  liftPct(l: any) { return Math.min((l.current / l.goal) * 100, 100); }

  // Challenge
  toggleTask(i: number) { this.challengeTasks[i].done = !this.challengeTasks[i].done; }
  get doneCount() { return this.challengeTasks.filter(t => t.done).length; }
  get xp() { return this.doneCount * 100; }
  get xpPct() { return (this.xp / 300) * 100; }

  // Programmes
  startWorkout(i: number) {
    this.selectedProgramme = i;
    this.workoutSession = this.programmes[i].exercises.map((ex, idx) => ({
      ...ex, status: idx === 0 ? 'next' : 'pending', completedSets: 0
    }));
  }
  completeSet(i: number) {
    this.workoutSession[i].completedSets++;
    if (this.workoutSession[i].completedSets >= this.workoutSession[i].sets) {
      this.workoutSession[i].status = 'done';
      const next = this.workoutSession.findIndex((e, idx) => idx > i && e.status === 'pending');
      if (next !== -1) this.workoutSession[next].status = 'next';
    }
  }
  get workoutProgress() {
    if (!this.workoutSession.length) return 0;
    return Math.round((this.workoutSession.filter(e => e.status === 'done').length / this.workoutSession.length) * 100);
  }
  get allWorkoutDone() { return this.workoutSession.every(e => e.status === 'done'); }

  // Progress
  get progressData() {
    const w = this.userInfo?.weight || 78;
    return [w-8,w-6,w-4,w-3,w-2,w-1,w];
  }
  get progressMax() { return (this.userInfo?.weight || 78) + 7; }
  get progressMin() { return (this.userInfo?.weight || 78) - 12; }
  progressBarH(v: number) { return Math.max(((v - this.progressMin) / (this.progressMax - this.progressMin)) * 100, 5); }

  // AI Chat
  setQuickQ(q: string) { this.chatInput = q; }
  async sendMessage() {
    if (!this.chatInput.trim() || this.loading) return;
    const userMsg = this.chatInput.trim();
    this.chatInput = '';
    this.messages.push({ role: 'user', content: userMsg });
    this.loading = true;
    this.shouldScroll = true;

    try {
      const history = this.messages.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 500,
          system: `You are a professional fitness coach for HydroGym app. User: ${this.username}, Goal: ${this.userInfo?.goal || 'muscle gain'}. Be friendly and motivating. Keep responses concise (3-4 sentences max). Always respond in the same language the user writes in.`,
          messages: history
        })
      });
      const data = await res.json();
      this.messages.push({ role: 'assistant', content: data.error ? `❌ ${data.error.message}` : data.content[0].text });
    } catch {
      this.messages.push({ role: 'assistant', content: '❌ Connection error. Try again!' });
    }
    this.loading = false;
    this.shouldScroll = true;
  }
  handleChatKey(e: KeyboardEvent) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendMessage(); } }
}
