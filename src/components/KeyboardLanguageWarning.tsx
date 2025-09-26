'use client';

import React, { useState, useEffect } from 'react';

interface KeyboardLanguageWarningProps {
  onClose: () => void;
}

export function KeyboardLanguageWarning({ onClose }: KeyboardLanguageWarningProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300); // 애니메이션 완료 후 콜백 호출
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isVisible) return null;

  return (
    <div 
      className="keyboard-warning-overlay"
      onClick={handleOverlayClick}
    >
      <div className="keyboard-warning-modal">
        <div className="warning-header">
          <div className="warning-icon">⚠️</div>
          <h2>키보드 언어 설정 확인</h2>
          <button 
            className="warning-close-btn"
            onClick={handleClose}
            aria-label="닫기"
          >
            ×
          </button>
        </div>
        
        <div className="warning-content">
          <p>
            현재 키보드 언어 설정이 <strong>한국어</strong>로 되어 있는 것 같습니다.
          </p>
          <p>
            IT 타이핑 연습을 위해서는 <strong>영어(미국)</strong> 키보드 설정을 권장합니다.
          </p>
          
          <div className="warning-steps">
            <h3>키보드 언어 변경 방법:</h3>
            <ol>
              <li>
                <strong>Windows:</strong> 
                <br />• Alt + Shift 키를 눌러 언어 전환
                <br />• 또는 작업표시줄의 언어 표시를 클릭하여 영어 선택
              </li>
              <li>
                <strong>Mac:</strong>
                <br />• Control + Space 키를 눌러 언어 전환
                <br />• 또는 메뉴바의 언어 표시를 클릭하여 영어 선택
              </li>
            </ol>
          </div>
          
          <div className="warning-tip">
            💡 <strong>팁:</strong> 영어 키보드로 설정하면 영타 연습에 최적화된 환경을 제공합니다.
          </div>
        </div>
        
        <div className="warning-actions">
          <button 
            className="warning-button secondary"
            onClick={handleClose}
          >
            나중에 변경하기
          </button>
          <button 
            className="warning-button primary"
            onClick={handleClose}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
