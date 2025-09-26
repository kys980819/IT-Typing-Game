'use client';
import React from 'react';

interface WordDisplayProps {
	word: string;
	meaning: string;
}

export function WordDisplay({ word, meaning }: WordDisplayProps) {
	return (
		<div className="word-display">
			<div className="current-word">{word}</div>
			<div className="word-meaning">{meaning}</div>
		</div>
	);
}
