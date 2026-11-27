import { writeFile } from 'node:fs/promises';

const DATA_FILE = new URL('../data/workouts.json', import.meta.url);
const data = [
    {
        exercise: 'Weighted Pullups',
        sets: '2',
        reps: '6',
        weight: '30',
        variation: 'N/A'
    },
    {
        exercise: 'Handstand Pushups',
        sets: '2',
        reps: '8',
        weight: '0',
        variation: 'Freestanding'
    },
    {
        exercise: 'Front Lever Rows',
        sets: '2',
        reps: '8',
        weight: '0',
        variation: 'Advanced Tuck'
    },
    {
        exercise: 'Inclined Bench Press',
        sets: '2',
        reps: '7',
        weight: '65',
        variation: 'N/A'
    },
    {
        exercise: 'Inclined Bicep Curls',
        sets: '2',
        reps: '5',
        weight: '18',
        variation: 'N/A'
    }
]

try {
  // Convert object to formatted JSON string and write to file
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  console.log('JSON file saved successfully!');
} catch (error) {
  console.error('Error writing file:', error);
}