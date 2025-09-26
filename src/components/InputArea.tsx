'use client';
import React, { forwardRef, useEffect } from 'react';

interface InputAreaProps {
	enabled: boolean;
	target: string;
	onChange: (value: string) => void;
	onEnter: () => void;
	inputStatus: 'none' | 'correct' | 'incorrect';
}

export const InputArea = forwardRef<HTMLInputElement, InputAreaProps>(
	({ enabled, target, onChange, onEnter }, ref) => {
		useEffect(() => {
			if (enabled && ref && 'current' in ref && ref.current) {
				ref.current.focus();
			}
		}, [enabled, ref]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
            if (e.key === 'Enter') {
                onEnter();
            }
        };

		const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
			onChange(e.target.value);
		};

		return (
			<div className="input-area">
				<input
					ref={ref}
					type="text"
					className="typing-input"
					placeholder="여기에 타이핑하세요..."
					autoComplete="off"
					spellCheck={false}
					disabled={!enabled}
					onChange={handleChange}
                    onKeyDown={handleKeyDown}
				/>
				<button
					className="next-btn"
					onClick={onEnter}
					disabled={!enabled}
				>
					입력
				</button>
			</div>
		);
	}
);

InputArea.displayName = 'InputArea';
