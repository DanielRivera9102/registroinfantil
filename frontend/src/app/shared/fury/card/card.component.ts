import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  Input,
  ViewEncapsulation,
} from '@angular/core';

/** Main Fury-style card container. */
@Component({
  selector: 'fury-card',
  standalone: false,
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  host: { class: 'fury-card' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FuryCard {}

/** Card header with projected heading, subheading and optional actions. */
@Component({
  selector: 'fury-card-header',
  standalone: false,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fury-card-header' },
  template: `
    <div class="fury-card-header-heading-group">
      <ng-content select="fury-card-header-heading"></ng-content>
      <ng-content select="fury-card-header-subheading"></ng-content>
    </div>
    <ng-content></ng-content>
    <ng-content select="fury-card-header-actions"></ng-content>
  `,
})
export class FuryCardHeader {}

/** Main content area of a Fury card. */
@Component({
  selector: 'fury-card-content',
  standalone: false,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fury-card-content' },
  template: '<ng-content></ng-content>',
})
export class FuryCardContent {}

@Directive({
  selector: 'fury-card-header-heading',
  standalone: false,
  host: { class: 'fury-card-header-heading' },
})
export class FuryCardHeaderTitle {}

@Directive({
  selector: 'fury-card-header-subheading',
  standalone: false,
  host: { class: 'fury-card-header-subheading' },
})
export class FuryCardHeaderSubTitle {}

@Directive({
  selector: 'fury-card-header-actions',
  standalone: false,
  host: { class: 'fury-card-header-actions' },
})
export class FuryCardHeaderActions {}

@Directive({
  selector: 'fury-card-actions',
  standalone: false,
  host: {
    class: 'fury-card-actions',
    '[class.fury-card-actions-align-end]': 'align === "end"',
  },
})
export class FuryCardActions {
  /** Aligns action buttons at the beginning or end of the card. */
  @Input() align: 'start' | 'end' = 'start';
}
