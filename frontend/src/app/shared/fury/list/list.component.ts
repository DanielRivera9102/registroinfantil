import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewEncapsulation
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ListColumn } from './list-column.model';

@Component({
  selector: 'fury-list',
  standalone: false,
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
  // Necesario para que los estilos del wrapper también alcancen
  // la tabla Material que se proyecta mediante ng-content.
  encapsulation: ViewEncapsulation.None
})
export class ListComponent implements OnDestroy {
  @Input() name = '';
  @Input() columns: ListColumn[] = [];
  @Input() hideHeader = false;

  @Output() filterChange = new EventEmitter<string>();

  private readonly filterInput$ = new Subject<string>();
  private readonly filterSubscription: Subscription;

  constructor() {
    this.filterSubscription = this.filterInput$
      .pipe(
        debounceTime(150),
        distinctUntilChanged()
      )
      .subscribe(value => this.filterChange.emit(value));
  }

  onFilterInput(value: string): void {
    this.filterInput$.next(value);
  }

  toggleColumnVisibility(column: ListColumn, event: Event): void {
    event.stopPropagation();
    column.visible = !column.visible;
  }

  ngOnDestroy(): void {
    this.filterSubscription.unsubscribe();
    this.filterInput$.complete();
  }
}
