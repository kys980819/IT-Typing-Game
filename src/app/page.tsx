'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { itWords, Word } from '../data/itWords';
import { Stats } from '../components/Stats';
import { WordDisplay } from '../components/WordDisplay';
import { InputArea } from '../components/InputArea';
import { ProgressBar } from '../components/ProgressBar';
import { Controls } from '../components/Controls';
import { KeyboardLanguageWarning } from '../components/KeyboardLanguageWarning';
import { analyzeKeyboardLanguagePattern } from '../utils/keyboardLanguageDetection';

export type GameState = {
	currentWordIndex: number;
	isPlaying: boolean;
	isPaused: boolean;
	startTime: number | null;
	correctChars: number;
	totalChars: number;
	score: number;
	completedWords: Set<number>;
	inputStatus: 'none' | 'correct' | 'incorrect';
	selectedCategory: string | null;
	filteredWords: Word[];
	showKeyboardWarning: boolean;
	koreanKeyboardPattern: number;
};

export default function Home() {
	// 초기 단어들을 랜덤하게 섞는 함수
	const getShuffledWords = () => {
		const shuffled = [...itWords];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}
		return shuffled;
	};

	const [state, setState] = useState<GameState>({
		currentWordIndex: 0,
		isPlaying: false,
		isPaused: false,
		startTime: null,
		correctChars: 0,
		totalChars: 0,
		score: 0,
		completedWords: new Set(),
		inputStatus: 'none',
		selectedCategory: null,
		filteredWords: getShuffledWords(),
		showKeyboardWarning: false,
		koreanKeyboardPattern: 0
	});

	const inputRef = useRef<HTMLInputElement>(null);
	const [currentTypedText, setCurrentTypedText] = useState('');

	const currentWord = state.filteredWords[state.currentWordIndex];

	// 카테고리 목록 생성
	const categories = useMemo(() => {
		const categorySet = new Set<string>();
		itWords.forEach(word => {
			if (word.category) {
				categorySet.add(word.category);
			}
		});
		return Array.from(categorySet).sort();
	}, []);

	// 카테고리별 단어 수 계산
	const categoryCounts = useMemo(() => {
		const counts: { [key: string]: number } = {};
		itWords.forEach(word => {
			if (word.category) {
				counts[word.category] = (counts[word.category] || 0) + 1;
			}
		});
		return counts;
	}, []);

	// 카테고리 표시 이름 함수
	function getCategoryDisplayName(category: string): string {
		const displayNames: { [key: string]: string } = {
			'git': 'Git',
			'tools': '개발 도구',
			'languages': '프로그래밍 언어',
			'frameworks': '프레임워크',
			'libraries': '라이브러리',
			'state': '상태 관리',
			'api': 'API & 데이터',
			'concepts': '프로그래밍 개념',
			'performance': '성능 최적화',
			'terminal': '터미널/CLI',
			'aws': 'AWS',
			'linux': '리눅스'
		};
		return displayNames[category] || category;
	}

	const accuracyPercent = useMemo(() => {
		if (state.totalChars === 0) return 100;
		return Math.round((state.correctChars / state.totalChars) * 100);
	}, [state.correctChars, state.totalChars]);

	const wpm = useMemo(() => {
		if (!state.startTime || !state.isPlaying) return 0;
		const elapsedMinutes = (Date.now() - state.startTime) / 1000 / 60;
		if (elapsedMinutes <= 0) return 0;
		return Math.round(state.correctChars / 5 / elapsedMinutes);
	}, [state.correctChars, state.startTime, state.isPlaying]);

	// 배열을 랜덤하게 섞는 함수
	function shuffleArray<T>(array: T[]): T[] {
		const shuffled = [...array];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}
		return shuffled;
	}

	function selectCategory(category: string | null) {
		const filteredWords = category 
			? itWords.filter(word => word.category === category)
			: itWords;
		
		// 단어들을 랜덤하게 섞기
		const shuffledWords = shuffleArray(filteredWords);
		
		setState(s => ({
			...s,
			selectedCategory: category,
			filteredWords: shuffledWords,
			currentWordIndex: 0,
			completedWords: new Set(),
			score: 0,
			correctChars: 0,
			totalChars: 0,
			showKeyboardWarning: false,
			koreanKeyboardPattern: 0
		}));
	}

	function startGame() {
		if (state.filteredWords.length === 0) {
			alert('선택된 카테고리에 단어가 없습니다. 다른 카테고리를 선택해주세요.');
			return;
		}
		setState(s => ({ ...s, isPlaying: true, isPaused: false, startTime: Date.now() }));
		queueMicrotask(() => inputRef.current?.focus());
	}

	function resetGame() {
		// 현재 카테고리의 단어들을 다시 섞기
		const currentWords = state.selectedCategory 
			? itWords.filter(word => word.category === state.selectedCategory)
			: itWords;
		const shuffledWords = shuffleArray(currentWords);
		
		setState({
			currentWordIndex: 0,
			isPlaying: false,
			isPaused: false,
			startTime: null,
			correctChars: 0,
			totalChars: 0,
			score: 0,
			completedWords: new Set(),
			inputStatus: 'none',
			selectedCategory: state.selectedCategory,
			filteredWords: shuffledWords,
			showKeyboardWarning: false,
			koreanKeyboardPattern: 0
		});
	}

	function togglePause() {
		setState(s => ({ ...s, isPaused: !s.isPaused }));
	}

	function closeKeyboardWarning() {
		setState(s => ({ ...s, showKeyboardWarning: false }));
	}

	function handleTyping(value: string) {
		if (!state.isPlaying || state.isPaused || !currentWord) return;
		setCurrentTypedText(value); // 현재 타이핑 중인 텍스트 저장
		const input = value.toLowerCase();
		const target = currentWord.word.toLowerCase();

		let correctCount = 0;
		let hasIncorrectInput = false;
		
		for (let i = 0; i < Math.min(input.length, target.length); i++) {
			if (input[i] === target[i]) {
				correctCount++;
			} else {
				hasIncorrectInput = true;
			}
		}

		// 키보드 언어 패턴 분석
		const koreanPattern = analyzeKeyboardLanguagePattern(input, target);
		
		// 한국어 키보드 패턴이 0.3 이상이고, 입력이 정확히 3글자일 때 경고 표시
		if (koreanPattern >= 0.3 && input.length === 3 && !state.showKeyboardWarning) {
			setState(s => ({ 
				...s, 
				totalChars: input.length, 
				correctChars: correctCount, 
				inputStatus: 'none',
				showKeyboardWarning: true,
				koreanKeyboardPattern: koreanPattern
			}));
		} else {
			// 잘못된 입력이 있으면 피드백 표시
			if (hasIncorrectInput && input.length > 0) {
				setState(s => ({ 
					...s, 
					totalChars: input.length, 
					correctChars: correctCount, 
					inputStatus: 'incorrect',
					koreanKeyboardPattern: koreanPattern
				}));
				
				// 2초 후 피드백 제거
				setTimeout(() => {
					setState(s => ({ ...s, inputStatus: 'none' }));
				}, 2000);
			} else {
				setState(s => ({ 
					...s, 
					totalChars: input.length, 
					correctChars: correctCount, 
					inputStatus: 'none',
					koreanKeyboardPattern: koreanPattern
				}));
			}
		}
	}

	// 입력 박스 옆의 입력 버튼용 함수 (정확한 입력일 때만 다음 단어로)
	function submitInput() {
		if (!currentWord) return;
		
		// 입력된 텍스트가 정확한지 확인
		const inputText = currentTypedText.toLowerCase().trim();
		const targetText = currentWord.word.toLowerCase();
		
		if (inputText !== targetText) {
			// 입력이 틀렸을 때 피드백
			setState(s => ({ ...s, inputStatus: 'incorrect' }));
			setTimeout(() => {
				setState(s => ({ ...s, inputStatus: 'none' }));
			}, 2000);
			return;
		}

		// 입력이 맞았을 때 피드백
		setState(s => ({ ...s, inputStatus: 'correct' }));
		
		setTimeout(() => {
			// 입력이 맞았을 때 다음 단어로 진행
			setState(s => {
				if (s.currentWordIndex >= s.filteredWords.length - 1) {
					// 게임 종료는 별도로 처리
					setTimeout(() => endGame(), 0);
					return s;
				}

				const acc = s.totalChars > 0 ? s.correctChars / s.totalChars : 1;
				const baseScore = Math.round(acc * 100);
				const speedBonus = Math.min(s.correctChars * 2, 50);

				const newCompletedWords = new Set(s.completedWords);
				newCompletedWords.add(s.currentWordIndex);
				
				return {
					...s,
					score: s.score + baseScore + speedBonus,
					completedWords: newCompletedWords,
					currentWordIndex: s.currentWordIndex + 1,
					totalChars: 0,
					correctChars: 0,
					inputStatus: 'none'
				};
			});
			setCurrentTypedText(''); // 다음 단어로 넘어갈 때 타이핑 텍스트 초기화
			queueMicrotask(() => inputRef.current && (inputRef.current.value = ''));
		}, 1000);
	}

	// 키보드 가이드 아래의 다음단어 버튼용 함수 (입력 내용과 상관없이 다음 단어로)
	function nextWord() {
		if (!currentWord) return;
		
		// 입력 내용과 상관없이 바로 다음 단어로 넘어감
		setState(s => {
			if (s.currentWordIndex >= s.filteredWords.length - 1) {
				// 게임 종료는 별도로 처리
				setTimeout(() => endGame(), 0);
				return s;
			}

			// 입력된 텍스트가 정확한지 확인 (점수 계산용)
			const inputText = currentTypedText.toLowerCase().trim();
			const targetText = currentWord.word.toLowerCase();
			const isCorrect = inputText === targetText;
			
			// 정확도에 따른 점수 계산
			const acc = s.totalChars > 0 ? s.correctChars / s.totalChars : 1;
			const baseScore = Math.round(acc * 100);
			const speedBonus = Math.min(s.correctChars * 2, 50);
			const finalScore = isCorrect ? baseScore + speedBonus : Math.round(baseScore * 0.5); // 틀렸으면 점수 절반

			const newCompletedWords = new Set(s.completedWords);
			newCompletedWords.add(s.currentWordIndex);
			
			return {
				...s,
				score: s.score + finalScore,
				completedWords: newCompletedWords,
				currentWordIndex: s.currentWordIndex + 1,
				totalChars: 0,
				correctChars: 0,
				inputStatus: 'none'
			};
		});
		setCurrentTypedText(''); // 다음 단어로 넘어갈 때 타이핑 텍스트 초기화
		queueMicrotask(() => inputRef.current && (inputRef.current.value = ''));
	}

	function endGame() {
		setState(s => {
			// 게임 완료 후 새로운 단어 순서로 준비
			const currentWords = s.selectedCategory 
				? itWords.filter(word => word.category === s.selectedCategory)
				: itWords;
			const shuffledWords = shuffleArray(currentWords);
			
			// 게임 완료 알림
			setTimeout(() => {
				alert(`게임 완료!\n\n최종 점수: ${s.score}\n정확도: ${Math.round((s.totalChars > 0 ? s.correctChars / s.totalChars : 1) * 100)}%\n완료한 단어: ${s.completedWords.size}/${s.filteredWords.length}`);
			}, 0);
			
			// 새로운 단어 순서로 리셋
			setTimeout(() => {
				setState(prevState => ({
					...prevState,
					filteredWords: shuffledWords,
					currentWordIndex: 0,
					completedWords: new Set(),
					score: 0,
					correctChars: 0,
					totalChars: 0,
					inputStatus: 'none',
					showKeyboardWarning: false,
					koreanKeyboardPattern: 0
				}));
			}, 100);
			
			return { ...s, isPlaying: false, isPaused: false };
		});
	}

	// 키보드 가이드 컴포넌트
	function KeyboardGuide({ currentWord, typedText }: { currentWord: string, typedText: string }) {
		const keyboardLayout = [
			// 첫 번째 행: 숫자와 특수문자
			[
				{ key: '`', label: '`', type: 'special' },
				{ key: '1', label: '1', type: 'number' },
				{ key: '2', label: '2', type: 'number' },
				{ key: '3', label: '3', type: 'number' },
				{ key: '4', label: '4', type: 'number' },
				{ key: '5', label: '5', type: 'number' },
				{ key: '6', label: '6', type: 'number' },
				{ key: '7', label: '7', type: 'number' },
				{ key: '8', label: '8', type: 'number' },
				{ key: '9', label: '9', type: 'number' },
				{ key: '0', label: '0', type: 'number' },
				{ key: '-', label: '-', type: 'special' },
				{ key: '=', label: '=', type: 'special' },
				{ key: 'Backspace', label: '⌫', type: 'function', width: 'wide' }
			],
			// 두 번째 행: QWERTY
			[
				{ key: 'Tab', label: 'Tab', type: 'function', width: 'medium' },
				{ key: 'Q', label: 'Q', type: 'letter' },
				{ key: 'W', label: 'W', type: 'letter' },
				{ key: 'E', label: 'E', type: 'letter' },
				{ key: 'R', label: 'R', type: 'letter' },
				{ key: 'T', label: 'T', type: 'letter' },
				{ key: 'Y', label: 'Y', type: 'letter' },
				{ key: 'U', label: 'U', type: 'letter' },
				{ key: 'I', label: 'I', type: 'letter' },
				{ key: 'O', label: 'O', type: 'letter' },
				{ key: 'P', label: 'P', type: 'letter' },
				{ key: '[', label: '[', type: 'special' },
				{ key: ']', label: ']', type: 'special' },
				{ key: '\\', label: '\\', type: 'special' }
			],
			// 세 번째 행: ASDF
			[
				{ key: 'CapsLock', label: 'Caps', type: 'function', width: 'medium' },
				{ key: 'A', label: 'A', type: 'letter' },
				{ key: 'S', label: 'S', type: 'letter' },
				{ key: 'D', label: 'D', type: 'letter' },
				{ key: 'F', label: 'F', type: 'letter' },
				{ key: 'G', label: 'G', type: 'letter' },
				{ key: 'H', label: 'H', type: 'letter' },
				{ key: 'J', label: 'J', type: 'letter' },
				{ key: 'K', label: 'K', type: 'letter' },
				{ key: 'L', label: 'L', type: 'letter' },
				{ key: ';', label: ';', type: 'special' },
				{ key: "'", label: "'", type: 'special' },
				{ key: 'Enter', label: '↵', type: 'function', width: 'wide' }
			],
			// 네 번째 행: ZXCV
			[
				{ key: 'Shift', label: '⇧', type: 'function', width: 'wide' },
				{ key: 'Z', label: 'Z', type: 'letter' },
				{ key: 'X', label: 'X', type: 'letter' },
				{ key: 'C', label: 'C', type: 'letter' },
				{ key: 'V', label: 'V', type: 'letter' },
				{ key: 'B', label: 'B', type: 'letter' },
				{ key: 'N', label: 'N', type: 'letter' },
				{ key: 'M', label: 'M', type: 'letter' },
				{ key: ',', label: ',', type: 'special' },
				{ key: '.', label: '.', type: 'special' },
				{ key: '/', label: '/', type: 'special' },
				{ key: 'Shift', label: '⇧', type: 'function', width: 'wide' }
			],
			// 다섯 번째 행: 스페이스바와 컨트롤 키들
			[
				{ key: 'Ctrl', label: 'Ctrl', type: 'function', width: 'medium' },
				{ key: 'Win', label: '⊞', type: 'function', width: 'medium' },
				{ key: 'Alt', label: 'Alt', type: 'function', width: 'medium' },
				{ key: 'Space', label: 'Space', type: 'function', width: 'extra-wide' },
				{ key: 'Alt', label: 'Alt', type: 'function', width: 'medium' },
				{ key: 'Win', label: '⊞', type: 'function', width: 'medium' },
				{ key: 'Menu', label: '☰', type: 'function', width: 'medium' },
				{ key: 'Ctrl', label: 'Ctrl', type: 'function', width: 'medium' }
			]
		];

		const currentIndex = typedText.length;
		const currentChar = currentWord[currentIndex]?.toUpperCase();

		const getKeyState = (keyObj: any) => {
			const upperKey = keyObj.key.toUpperCase();
			const upperWord = currentWord.toUpperCase();
			const upperTyped = typedText.toUpperCase();

			// 문자 키만 상태 체크
			if (keyObj.type === 'letter') {
				if (upperKey === currentChar) return 'current';
				
				for (let i = 0; i < upperTyped.length; i++) {
					if (upperKey === upperWord[i]) {
						return upperTyped[i] === upperWord[i] ? 'correct' : 'incorrect';
					}
				}

				for (let i = currentIndex + 1; i < upperWord.length; i++) {
					if (upperKey === upperWord[i]) return 'upcoming';
				}
			}

			return 'normal';
		};

		return (
			<div className="keyboard-guide">
				<h3>⌨️ 키보드 가이드</h3>
				<div className="keyboard">
					{keyboardLayout.map((row, rowIndex) => (
						<div key={rowIndex} className="keyboard-row">
							{row.map((keyObj, keyIndex) => {
								const state = getKeyState(keyObj);
								const keyClass = `key ${state} ${keyObj.type} ${keyObj.width || 'normal'}`;
								return (
									<div
										key={`${rowIndex}-${keyIndex}`}
										className={keyClass}
										title={state === 'current' ? '현재 타이핑할 글자' : 
											   state === 'correct' ? '올바르게 타이핑한 글자' :
											   state === 'incorrect' ? '잘못 타이핑한 글자' :
											   state === 'upcoming' ? '앞으로 타이핑할 글자' : 
											   keyObj.type === 'function' ? '기능 키' :
											   keyObj.type === 'number' ? '숫자 키' : '특수 문자'}
									>
										{keyObj.label}
									</div>
								);
							})}
						</div>
					))}
				</div>
				<div className="keyboard-legend">
					<div className="legend-item">
						<div className="legend-key current"></div>
						<span>현재 타이핑할 글자</span>
					</div>
					<div className="legend-item">
						<div className="legend-key correct"></div>
						<span>올바른 글자</span>
					</div>
					<div className="legend-item">
						<div className="legend-key incorrect"></div>
						<span>잘못된 글자</span>
					</div>
					<div className="legend-item">
						<div className="legend-key upcoming"></div>
						<span>앞으로 타이핑할 글자</span>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="container">
			{state.showKeyboardWarning && (
				<KeyboardLanguageWarning onClose={closeKeyboardWarning} />
			)}
			
			<header className="header">
				<h1>💻 IT 타이핑 마스터</h1>
				<p>IT 용어로 영타를 연습하고 개발자 용어를 배워보세요!</p>
			</header>

			{!state.isPlaying ? (
				<div className="start-screen">
					<div className="start-content">
						<h2>🎯 IT 타이핑 마스터</h2>
						<p>IT 용어를 타이핑하면서 영타 실력과 개발 용어를 동시에 익혀보세요!</p>
						
						{/* 카테고리 선택 */}
						<div className="category-selection">
							<h3>📂 카테고리 선택</h3>
							<div className="category-buttons">
								<button 
									className={`category-btn ${state.selectedCategory === null ? 'active' : ''}`}
									onClick={() => selectCategory(null)}
								>
									전체 ({itWords.length})
								</button>
								{categories.map(category => (
									<button
										key={category}
										className={`category-btn ${state.selectedCategory === category ? 'active' : ''}`}
										onClick={() => selectCategory(category)}
									>
										{getCategoryDisplayName(category)} ({categoryCounts[category]})
									</button>
								))}
							</div>
						</div>

						<button className="start-button" onClick={startGame}>
							🎮 시작하기
						</button>
						<Link href="/words" className="words-link">
							📚 IT 용어 사전 보기
						</Link>
					</div>
				</div>
			) : (
				<div className="game-area">
					<Stats accuracy={`${accuracyPercent}%`} wpm={wpm} score={state.score} />
					{currentWord ? (
						<>
							<WordDisplay word={currentWord.word} meaning={currentWord.meaning} />
							<InputArea
								ref={inputRef}
								enabled={state.isPlaying && !state.isPaused}
								target={currentWord.word}
								onChange={handleTyping}
								onEnter={() => submitInput()}
								inputStatus={state.inputStatus}
							/>
							{state.inputStatus === 'incorrect' && (
								<div className="input-error-message">
									⚠️ 잘못된 입력입니다. 올바른 글자를 입력해주세요.
								</div>
							)}
							<ProgressBar progress={(state.currentWordIndex / state.filteredWords.length) * 100} />
							<KeyboardGuide currentWord={currentWord.word} typedText={currentTypedText} />
						</>
					) : (
						<div className="no-word-message">
							<p>단어를 불러오는 중...</p>
						</div>
					)}
					<Controls
						canStart={!state.isPlaying}
						canPause={state.isPlaying}
						isPaused={state.isPaused}
						onStart={startGame}
						onReset={resetGame}
						onTogglePause={togglePause}
						onNext={nextWord}
					/>
				</div>
			)}
		</div>
	);
}