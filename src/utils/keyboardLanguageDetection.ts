/**
 * 키보드 언어 설정을 감지하는 유틸리티 함수들
 */

// 한국어 키보드에서 입력되는 특수 문자들
const koreanKeyboardChars = {
  // 숫자 행
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  '-': '_',
  '=': '+',
  
  // 문자 행
  'q': 'ㅂ',
  'w': 'ㅈ',
  'e': 'ㄷ',
  'r': 'ㄱ',
  't': 'ㅅ',
  'y': 'ㅛ',
  'u': 'ㅕ',
  'i': 'ㅑ',
  'o': 'ㅐ',
  'p': 'ㅔ',
  '[': '[',
  ']': ']',
  '\\': '\\',
  
  // ASDF 행
  'a': 'ㅁ',
  's': 'ㄴ',
  'd': 'ㅇ',
  'f': 'ㄹ',
  'g': 'ㅎ',
  'h': 'ㅗ',
  'j': 'ㅓ',
  'k': 'ㅏ',
  'l': 'ㅣ',
  ';': ';',
  "'": "'",
  
  // ZXCV 행
  'z': 'ㅋ',
  'x': 'ㅌ',
  'c': 'ㅊ',
  'v': 'ㅍ',
  'b': 'ㅠ',
  'n': 'ㅜ',
  'm': 'ㅡ',
  ',': ',',
  '.': '.',
  '/': '/'
};

/**
 * 입력된 문자가 한국어 키보드에서 나온 것인지 감지
 * @param input 입력된 문자
 * @param expected 예상되는 문자
 * @returns 한국어 키보드 사용 여부
 */
export function detectKoreanKeyboard(input: string, expected: string): boolean {
  if (!input || !expected) return false;
  
  const inputLower = input.toLowerCase();
  const expectedLower = expected.toLowerCase();
  
  // 입력된 문자가 예상 문자와 다르고, 한국어 키보드 매핑에 있는 경우
  if (inputLower !== expectedLower) {
    // 특수 문자 매핑 확인 (숫자 행)
    if (expectedLower in koreanKeyboardChars) {
      const koreanChar = koreanKeyboardChars[expectedLower as keyof typeof koreanKeyboardChars];
      if (inputLower === koreanChar.toLowerCase()) {
        return true;
      }
    }
    
    // 한글 자모 확인
    const koreanJamo = /[ㄱ-ㅎㅏ-ㅣ]/;
    if (koreanJamo.test(input)) {
      return true;
    }
  }
  
  return false;
}

/**
 * 키보드 이벤트에서 언어 설정을 감지
 * @param event 키보드 이벤트
 * @param expectedChar 예상되는 문자
 * @returns 한국어 키보드 사용 여부
 */
export function detectKeyboardLanguageFromEvent(
  event: KeyboardEvent, 
  expectedChar: string
): boolean {
  const inputChar = event.key;
  return detectKoreanKeyboard(inputChar, expectedChar);
}

/**
 * 연속된 잘못된 입력을 기반으로 키보드 언어 감지
 * @param inputs 입력된 문자 배열
 * @param expected 예상되는 문자 배열
 * @param threshold 임계값 (몇 개 이상의 잘못된 입력이 있어야 경고)
 * @returns 한국어 키보드 사용 여부
 */
export function detectKoreanKeyboardFromSequence(
  inputs: string[],
  expected: string[],
  threshold: number = 3
): boolean {
  if (inputs.length < threshold) return false;
  
  let koreanKeyboardCount = 0;
  const minLength = Math.min(inputs.length, expected.length);
  
  for (let i = 0; i < minLength; i++) {
    if (detectKoreanKeyboard(inputs[i], expected[i])) {
      koreanKeyboardCount++;
    }
  }
  
  return koreanKeyboardCount >= threshold;
}

/**
 * 사용자의 입력 패턴을 분석하여 키보드 언어 감지
 * @param userInput 사용자 입력
 * @param targetWord 목표 단어
 * @returns 한국어 키보드 사용 가능성 (0-1)
 */
export function analyzeKeyboardLanguagePattern(
  userInput: string,
  targetWord: string
): number {
  if (!userInput || !targetWord) return 0;
  
  const inputChars = userInput.split('');
  const targetChars = targetWord.split('');
  const minLength = Math.min(inputChars.length, targetChars.length);
  
  let koreanKeyboardMatches = 0;
  let totalComparisons = 0;
  
  for (let i = 0; i < minLength; i++) {
    if (inputChars[i] !== targetChars[i]) {
      totalComparisons++;
      if (detectKoreanKeyboard(inputChars[i], targetChars[i])) {
        koreanKeyboardMatches++;
      }
    }
  }
  
  return totalComparisons > 0 ? koreanKeyboardMatches / totalComparisons : 0;
}


