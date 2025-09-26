'use client';
import React from 'react';

interface StatsProps {
	accuracy: string;
	wpm: number;
	score: number;
}

export function Stats({ accuracy, wpm, score }: StatsProps) {
	return (
		<div className="stats">
			<div className="stat-item">
				<span className="stat-label">정확도</span>
				<span className="stat-value">{accuracy}</span>
			</div>
			<div className="stat-item">
				<span className="stat-label">속도 (WPM)</span>
				<span className="stat-value">{wpm}</span>
			</div>
			<div className="stat-item">
				<span className="stat-label">점수</span>
				<span className="stat-value">{score}</span>
			</div>
		</div>
	);
}


