import React, { useEffect, useState } from 'react';
import FloatingSymbols from '../FloatingSymbols';
import { STORY_PANELS } from '../../data/storyContent';
import { narrate, stopNarration, playClick } from '../../utils/audio';
import { getStoryNarration } from '../../utils/narration';

export default function StoryPhase({ audioEnabled, onComplete, onBack }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const panel = STORY_PANELS[slideIdx];
  const isFirst = slideIdx === 0;
  const isLast = slideIdx === STORY_PANELS.length - 1;

  useEffect(() => {
    stopNarration();
    if (audioEnabled) {
      narrate(getStoryNarration(slideIdx), audioEnabled);
    }
    return () => stopNarration();
  }, [slideIdx, audioEnabled]);

  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') {
        stopNarration();
        playClick(audioEnabled);
        if (slideIdx < STORY_PANELS.length - 1) setSlideIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft') {
        stopNarration();
        playClick(audioEnabled);
        if (slideIdx > 0) setSlideIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slideIdx, audioEnabled]);

  const goToSlide = (idx) => {
    stopNarration();
    playClick(audioEnabled);
    setSlideIdx(idx);
  };

  const handlePrev = () => {
    stopNarration();
    playClick(audioEnabled);
    if (isFirst) {
      onBack?.();
    } else {
      setSlideIdx((i) => i - 1);
    }
  };

  const handleNext = () => {
    stopNarration();
    playClick(audioEnabled);
    if (isLast) {
      onComplete?.();
    } else {
      setSlideIdx((i) => i + 1);
    }
  };

  return (
    <section className="phase-shell">
      <FloatingSymbols />
      <div className="glass-card phase-card story-card">
        <div className="phase-band story-band" />

        <div className="story-top">
          <div className="eyebrow orange">📖 PHASE 2 · STORY</div>
          <span className="slide-count">
            SLIDE {slideIdx + 1} / {STORY_PANELS.length}
          </span>
        </div>

        <div className="story-layout">
          <div className="story-art">
            <img src={panel.image} alt={panel.artCaption} />
            <div className="art-caption">{panel.artCaption}</div>
          </div>

          <div className="story-copy">
            <span className="story-tag">{panel.tag}</span>
            <h2 className="phase-title">{panel.title}</h2>
            {panel.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            {panel.quote && <blockquote>{panel.quote}</blockquote>}
            {panel.tip && (
              <div className="story-tip">
                <b>💡 Python Rule:</b> {panel.tip}
              </div>
            )}
          </div>
        </div>

        <div className="story-controls">
          <button type="button" className="btn-secondary" onClick={handlePrev}>
            &larr; {isFirst ? 'Wonder' : 'Back'}
          </button>

          <div className="dots" role="tablist" aria-label="Story slides">
            {STORY_PANELS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`dot ${idx === slideIdx ? 'active' : ''}`}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                onClick={() => goToSlide(idx)}
              />
            ))}
          </div>

          <div className="control-buttons">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                stopNarration();
                narrate(getStoryNarration(slideIdx), true);
              }}
            >
              🔊 Replay
            </button>
            <button type="button" className="btn-primary" onClick={handleNext}>
              {isLast ? 'Open the Python Lab →' : 'Next slide →'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
