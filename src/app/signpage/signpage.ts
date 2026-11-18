import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './signpage.html',
  styleUrl: './signpage.css',
})
export class SignpageComponent {}