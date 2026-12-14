import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private http = inject(HttpClient);

  numbers: string = '';
  numberArray: number[] = [];
  runs: number[][] = [];
  sortedNumbers = signal<number[]>([]);

  decompose() {
    if (this.numberArray.length === 0) {
      return;
    }

    this.runs = [];
    this.runs.push([this.numberArray[0]]);

    let row = 0;

    for (let i = 1; i < this.numberArray.length; i++) {
      if (this.numberArray[i] >= this.numberArray[i - 1]) {
        this.runs[row].push(this.numberArray[i]);
      }
      else {
        row++;
        this.runs.push([this.numberArray[i]]);
      }
    }
  }

  captureInput(): boolean {
    if (this.numbers.trim() === '') {
      alert('Please enter some numbers.');
      return false;
    }

    const values = this.numbers.split(',').map(value => value.trim());

    const numberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

    if (values.some(value =>
      !numberPattern.test(value) ||
      !Number.isFinite(Number(value))
    )) {
      alert('Please enter only valid decimal numbers separated by commas.');
      return false;
    }

    if (values.length > 10000) {
      alert('Maximum input size is 10,000 numbers.');
      return false;
    }

    this.numberArray = values.map(Number);

    let reversedPairs = 0;

    for (let i = 0; i < this.numberArray.length - 1; i++) {
      if (this.numberArray[i] > this.numberArray[i + 1]) {
        reversedPairs++;
      }
    }

    const reversedness = this.numberArray.length > 1
      ? (reversedPairs / (this.numberArray.length - 1)) * 100
      : 0;

    console.log('Reversedness:', reversedness.toFixed(2) + '%');

    if (reversedness > 70) {
      this.numberArray.reverse();
      console.log('Array reversed!');
    }

    this.runs = [];
    this.sortedNumbers.set([]);

    return true;
  }

  sendRuns() {
    if (!this.captureInput()) {
      return;
    }

    this.decompose();

    this.http.post<any>('/decompose', {
      runs: this.runs
    }).subscribe({
      next: response => {
        console.log('Python response:', response);
        this.sortedNumbers.set(response.sorted);
      },
      error: error => {
        console.error('Sorting request failed:', error);
        alert('Something went wrong while sorting. Please try again.');
      }
    });
  }
}