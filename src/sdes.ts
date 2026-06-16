export type Mode = 'encrypt' | 'decrypt';

export interface SDESSteps {
  keyGen: {
    p10: string;
    ls1_left: string;
    ls1_right: string;
    k1: string;
    ls2_left: string;
    ls2_right: string;
    k2: string;
  };
  ip: string;
  r1_L: string;
  r1_R: string;
  r1_EP: string;
  r1_XOR: string;
  r1_S0: string;
  r1_S1: string;
  r1_P4: string;
  r1_newL: string;
  swap: string;
  r2_L: string;
  r2_R: string;
  r2_EP: string;
  r2_XOR: string;
  r2_S0: string;
  r2_S1: string;
  r2_P4: string;
  r2_newL: string;
  ipInv: string;
  final: string;
}

const P10 = [2, 4, 1, 6, 3, 9, 0, 8, 7, 5];
const P8 = [5, 2, 6, 3, 7, 4, 9, 8];
const IP = [1, 5, 2, 0, 3, 7, 4, 6];
const IP_INV = [3, 0, 2, 4, 6, 1, 7, 5];
const EP = [3, 0, 1, 2, 1, 2, 3, 0];
const P4 = [1, 3, 2, 0];

const S0 = [
  [1, 0, 3, 2],
  [3, 2, 1, 0],
  [0, 2, 1, 3],
  [3, 1, 3, 2]
];

const S1 = [
  [0, 1, 2, 3],
  [2, 0, 1, 3],
  [3, 0, 1, 0],
  [2, 1, 0, 3]
];

function permute(input: string, permArr: number[]): string {
  return permArr.map(i => input[i]).join('');
}

function leftShift(input: string, shifts: number): string {
  return input.substring(shifts) + input.substring(0, shifts);
}

function xor(a: string, b: string): string {
  return a.split('').map((bit, i) => bit === b[i] ? '0' : '1').join('');
}

function sboxLookup(input: string, sbox: number[][]): string {
  const row = parseInt(input[0] + input[3], 2);
  const col = parseInt(input[1] + input[2], 2);
  return sbox[row][col].toString(2).padStart(2, '0');
}

export function generateKeys(key: string) {
  const p10 = permute(key, P10);
  const leftHalf = p10.substring(0, 5);
  const rightHalf = p10.substring(5, 10);

  const ls1_left = leftShift(leftHalf, 1);
  const ls1_right = leftShift(rightHalf, 1);
  const combinedLs1 = ls1_left + ls1_right;

  const k1 = permute(combinedLs1, P8);

  const ls2_left = leftShift(ls1_left, 2);
  const ls2_right = leftShift(ls1_right, 2);
  const combinedLs2 = ls2_left + ls2_right;

  const k2 = permute(combinedLs2, P8);

  return { 
    k1, k2, 
    steps: {
      p10, ls1_left, ls1_right, k1, ls2_left, ls2_right, k2
    } 
  };
}

function fK(input: string, key: string, stepsObj: Partial<SDESSteps>, roundName: 'r1' | 'r2') {
  const L = input.substring(0, 4);
  const R = input.substring(4, 8);
  stepsObj[`${roundName}_L`] = L;
  stepsObj[`${roundName}_R`] = R;

  const ep = permute(R, EP);
  stepsObj[`${roundName}_EP`] = ep;

  const xorRes = xor(ep, key);
  stepsObj[`${roundName}_XOR`] = xorRes;

  const s0Input = xorRes.substring(0, 4);
  const s1Input = xorRes.substring(4, 8);
  const s0Res = sboxLookup(s0Input, S0);
  const s1Res = sboxLookup(s1Input, S1);
  stepsObj[`${roundName}_S0`] = s0Res;
  stepsObj[`${roundName}_S1`] = s1Res;

  const sBoxCombined = s0Res + s1Res;
  const p4 = permute(sBoxCombined, P4);
  stepsObj[`${roundName}_P4`] = p4;

  const newL = xor(L, p4);
  stepsObj[`${roundName}_newL`] = newL;

  return newL + R;
}

export function sdes(input: string, key: string, mode: Mode): SDESSteps {
  const keys = generateKeys(key);
  const steps: Partial<SDESSteps> = { keyGen: keys.steps };

  // For decryption, use K2 in round 1 and K1 in round 2
  const key1 = mode === 'encrypt' ? keys.k1 : keys.k2;
  const key2 = mode === 'encrypt' ? keys.k2 : keys.k1;

  steps.ip = permute(input, IP);

  const round1Res = fK(steps.ip!, key1, steps, 'r1');

  // Swap
  const swapped = round1Res.substring(4, 8) + round1Res.substring(0, 4);
  steps.swap = swapped;

  const round2Res = fK(swapped, key2, steps, 'r2');

  steps.ipInv = permute(round2Res, IP_INV);
  steps.final = steps.ipInv;

  return steps as SDESSteps;
}
