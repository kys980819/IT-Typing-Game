'use client';

import React, { useState } from 'react';
import { itWords } from '../../data/itWords';
import Link from 'next/link';

export default function WordsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // 카테고리 목록 추출
  const categories = ['all', ...Array.from(new Set(itWords.map(word => word.category).filter(Boolean)))];

  // 필터링된 단어 목록
  const filteredWords = itWords.filter(word => {
    const matchesSearch = word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         word.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || word.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container">
      <header className="header">
        <h1>📚 IT 용어 사전</h1>
        <p>개발자들이 알아야 할 IT 용어들을 학습해보세요!</p>
      </header>

      <div className="game-area">
        {/* 검색 및 필터 영역 */}
        <div className="search-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="단어나 의미로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="category-filter">
            <label>카테고리:</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-select"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? '전체' : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 통계 정보 */}
        <div className="words-stats">
          <div className="stat-item">
            <span className="stat-label">총 단어 수</span>
            <span className="stat-value">{itWords.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">표시된 단어</span>
            <span className="stat-value">{filteredWords.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">카테고리</span>
            <span className="stat-value">{categories.length - 1}</span>
          </div>
        </div>

        {/* 단어 목록 */}
        <div className="words-grid">
          {filteredWords.map((word, index) => (
            <div key={index} className="word-card">
              <div className="word-header">
                <h3 className="word-title">{word.word}</h3>
                {word.category && (
                  <span className="word-category">{word.category}</span>
                )}
              </div>
              <p className="word-meaning">{word.meaning}</p>
            </div>
          ))}
        </div>

        {filteredWords.length === 0 && (
          <div className="no-results">
            <p>검색 결과가 없습니다.</p>
          </div>
        )}
      </div>

      {/* 네비게이션 버튼 */}
      <div className="controls">
        <Link href="/" className="control-btn primary">
          🏠 메인으로 돌아가기
        </Link>
        <Link href="/" className="control-btn secondary">
          🎮 타이핑 게임 시작
        </Link>
      </div>
    </div>
  );
}


