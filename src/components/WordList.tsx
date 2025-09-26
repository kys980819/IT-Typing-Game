'use client';
import React from 'react';
import { Word } from '../data/itWords';

interface WordListProps {
	words: Word[];
	currentIndex: number;
	completed: Set<number>;
	playing: boolean;
}

export function WordList({ words, currentIndex, completed, playing }: WordListProps) {
	return (
		<div className="word-list">
			<h3>오늘의 IT 용어들</h3>
			<div className="words-container">
				{words.map((word, index) => {
					let className = 'word-item';
					if (completed.has(index)) {
						className += ' completed';
					} else if (index === currentIndex && playing) {
						className += ' current';
					}

					return (
						<div key={index} className={className}>
							<div className="word">{word.word}</div>
							<div className="meaning">{word.meaning}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}


