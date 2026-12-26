import { AbstractControl } from '@angular/forms';

export function erroreshtml(control: AbstractControl | null): string {

    if (!control || !control.touched) {
        return '';
    }

    if (control.hasError('minlength')) {
        return 'El campo es demasiado corto';
    }

    if (control.hasError('maxlength')) {
        return 'El campo es demasiado largo';
    }
    
    if (control.hasError('required')) {
        return 'Este campo es obligatorio';
    }

    if (control.hasError('pattern')) {
        return 'El campo contiene caracteres inválidos';
    }

    if(control.hasError('fechaFutura')) {
        return 'La fecha de nacimiento no puede ser posterior a la actual';
    }

    return '';
}