'use client';
import React from 'react';

interface ControlsProps {
	canStart: boolean;
	canPause: boolean;
	isPaused: boolean;
	onStart: () => void;
	onReset: () => void;
	onTogglePause: () => void;
	onNext: () => void;
}

export function Controls({
	canStart,
	canPause,
	isPaused,
	onStart,
	onReset,
	onTogglePause,
	onNext
}: ControlsProps) {
	return (
		<div className="controls">
			<button
				className="control-btn primary"
				onClick={onStart}
				disabled={!canStart}
			>
				시작하기
			</button>
			<button
				className="control-btn secondary"
				onClick={onReset}
			>
				다시 시작
			</button>
			<button
				className="control-btn secondary"
				onClick={onTogglePause}
				disabled={!canPause}
			>
				{isPaused ? '계속하기' : '일시정지'}
			</button>
			<button
				className="control-btn secondary"
				onClick={onNext}
				disabled={!canPause}
			>
				다음단어
			</button>
		</div>
	);
}
