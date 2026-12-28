import { Component } from '@angular/core';
import { FooterBar } from '../footer-bar/footer-bar';

@Component({
  selector: 'app-footer',
  imports: [FooterBar],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {}
