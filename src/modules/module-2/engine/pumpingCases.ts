export const cases = [
  ['Remove y', 'xεz = xz', 'Skip the loop. After x the machine is already at the state where z starts.'],
  ['Original word', 'xyz', 'One trip reads y and returns to the same state. This is the original accepted word.'],
  ['Repeat twice', 'xyyz', 'Take two trips around the loop. Each trip ends where it began, so the same z still works.'],
  ['Repeat three times', 'xyyyz', 'Three trips read three copies of y. The machine still starts z from the same state.'],
]
