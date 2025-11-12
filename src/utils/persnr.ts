/**
 * Norwegian SSN/D-number generation and validation utilities
 *
 * D-numbers are test identifiers with day+40 in the first two digits.
 */

// Weight vectors for MOD11 control digit calculation
const VEKT1 = [3, 7, 6, 1, 8, 9, 4, 5, 2, 1, 0];
const VEKT2 = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2, 1];

/**
 * Calculate weighted sum of digit pairs
 */
function multiplyReduce(avec: number[], bvec: number[]): number {
  return avec.reduce((sum, a, i) => sum + a * bvec[i], 0);
}

/**
 * Add two control digits to 9-digit base
 * Returns null if control digits would be >= 10
 */
function calcParity(ppnr: string): string | null {
  // First control digit
  const digits9 = ppnr.slice(0, 9).split('').map(Number);
  const val1 = 11 - (multiplyReduce(digits9, VEKT1.slice(0, 9)) % 11);
  if (val1 >= 10) {
    return null;
  }
  const ppnr10 = ppnr + val1.toString();

  // Second control digit
  const digits10 = ppnr10.split('').map(Number);
  const val2 = 11 - (multiplyReduce(digits10, VEKT2.slice(0, 10)) % 11);
  if (val2 >= 10) {
    return null;
  }
  return ppnr10 + val2.toString();
}

/**
 * Verify both control digits of a Norwegian SSN/D-number
 */
export function isValid(pnr: string): boolean {
  if (pnr.length !== 11 || !/^\d{11}$/.test(pnr)) {
    return false;
  }

  const digits = pnr.split('').map(Number);
  return (
    multiplyReduce(digits, VEKT1) % 11 === 0 &&
    multiplyReduce(digits, VEKT2) % 11 === 0
  );
}

/**
 * Generate valid Norwegian D-numbers for testing purposes
 *
 * D-numbers are test identifiers with day+40 in the first two digits.
 * Returns an array of valid 11-digit D-numbers as strings.
 *
 * @param count - Number of D-numbers to generate (default: 40)
 * @returns Array of valid D-number strings
 */
export function generateTestPersnrs(count: number = 40): string[] {
  // Date: 25 years ago
  const today = new Date();
  const daysAgo = 25 * 365;
  const pastDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);

  const day = pastDate.getDate();
  const month = pastDate.getMonth() + 1; // JavaScript months are 0-indexed
  const year = pastDate.getFullYear() % 100; // Last 2 digits of year

  // D-number: day + 40
  const datepart = `${(day + 40).toString().padStart(2, '0')}${month
    .toString()
    .padStart(2, '0')}${year.toString().padStart(2, '0')}`;

  // Generate all valid D-numbers for this date (even individ numbers = female)
  const result: string[] = [];
  for (let inr = 0; inr < 1000; inr += 2) {
    const inrStr = inr.toString().padStart(3, '0');
    const pnr = calcParity(datepart + inrStr);
    if (pnr && isValid(pnr)) {
      result.push(pnr);
    }
  }

  // Return last 'count' valid numbers
  return result.slice(-count);
}

/**
 * Get a single valid test D-number
 * Convenient for examples and testing
 */
export function getTestPersnr(): string {
  return generateTestPersnrs(1)[0];
}
