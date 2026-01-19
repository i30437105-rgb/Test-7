'use client';
import React, { useState, useEffect } from 'react';

// ============================================
// ИКОНКИ
// ============================================

function LockIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="10" width="14" height="11" rx="2" fill="#FFD54F" stroke="#FFA000" strokeWidth="1.5"/>
      <path d="M8 10V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10" stroke="#FFA000" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="12" cy="15" r="1.5" fill="#FFA000"/>
    </svg>
  );
}

function TrophyIcon({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 8H34V20C34 25.5228 29.5228 30 24 30C18.4772 30 14 25.5228 14 20V8Z" fill="#FFD54F" stroke="#FFA000" strokeWidth="2"/>
      <path d="M14 12H10C8.89543 12 8 12.8954 8 14V16C8 18.7614 10.2386 21 13 21H14" stroke="#FFA000" strokeWidth="2"/>
      <path d="M34 12H38C39.1046 12 40 12.8954 40 14V16C40 18.7614 37.7614 21 35 21H34" stroke="#FFA000" strokeWidth="2"/>
      <rect x="20" y="30" width="8" height="6" fill="#FFD54F"/>
      <rect x="16" y="36" width="16" height="4" rx="1" fill="#FFA000"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

// ============================================
// ЦВЕТА И КОНСТАНТЫ
// ============================================

const sectionColors = {
  'Стратегия': {
    bg: '#5B9BD5',
    light: '#7BB3E0',
    darker: '#4A8BC5'
  },
  'Лидген': {
    bg: '#ED8936',
    light: '#F6AD55',
    darker: '#DD7926'
  },
  'Продажи': {
    bg: '#48BB78',
    light: '#68D391',
    darker: '#38AB68'
  }
};

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================

function getEntrepreneursPercent(scorePercent) {
  if (scorePercent <= 30) return 93;
  if (scorePercent <= 60) return 51;
  return 3;
}

function getCurrentLevel(blocks) {
  // Уровень = максимальный уровень среди зелёных блоков
  const greenBlocks = blocks.filter(b => b.status === 'success');
  if (greenBlocks.length === 0) return 0;
  return Math.max(...greenBlocks.map(b => b.level));
}

function isLevelUnlocked(level, blocks) {
  const blocksBelow = blocks.filter(b => b.level < level);
  return blocksBelow.every(b => b.status === 'success');
}

function generateLevelTooltip(level, blocks, sectionName) {
  if (level === 0) return null;
  
  const redBlocksBelow = blocks
    .filter(b => b.level < level && b.status === 'error')
    .map(b => b.title);
  
  if (redBlocksBelow.length === 0) return null;
  
  return `Для открытия уровня ${level} проработайте блоки раздела «${sectionName}»: ${redBlocksBelow.join(', ')}.`;
}

function generateTrophyTooltip(blocks, sectionName) {
  const redBlocks = blocks
    .filter(b => b.status === 'error')
    .map(b => b.title);
  
  if (redBlocks.length === 0) {
    return `🏆 Поздравляем! Раздел «${sectionName}» полностью проработан!`;
  }
  
  return `Для завершения раздела «${sectionName}» проработайте: ${redBlocks.join(', ')}.`;
}

// ============================================
// UI КОМПОНЕНТЫ
// ============================================

function ResultBlock({ block, isSelected, onClick, isExpanded }) {
  const isSuccess = block.status === 'success';
  const isError = block.status === 'error';
  
  const bgColor = isSuccess 
    ? (isSelected ? '#bbf7d0' : '#dcfce7')
    : isError 
      ? (isSelected ? '#fecaca' : '#fee2e2')
      : '#e5e5e5';
  
  const borderColor = isSuccess
    ? (isSelected ? '#22c55e' : '#86efac')
    : isError
      ? (isSelected ? '#ef4444' : '#fca5a5')
      : '#d4d4d4';
  
  const textColor = isSuccess ? '#166534' : isError ? '#991b1b' : '#525252';
  
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        padding: '14px 16px',
        background: bgColor,
        border: `2px solid ${borderColor}`,
        borderRadius: isExpanded ? '8px 8px 0 0' : '8px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'center',
        fontFamily: 'inherit',
        transform: isSelected ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isSelected 
          ? `0 4px 12px ${isSuccess ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` 
          : '0 2px 4px rgba(0,0,0,0.08)',
        position: 'relative',
        zIndex: 1
      }}
    >
      <div style={{
        fontSize: '13px',
        fontWeight: 600,
        color: textColor
      }}>
        {block.title}
      </div>
    </button>
  );
}

function BlockDetail({ block, onClose }) {
  const isSuccess = block.status === 'success';
  const recommendation = isSuccess ? block.yes_rec : block.no_rec;
  const statusColor = isSuccess ? '#22c55e' : '#ef4444';
  const statusBg = isSuccess ? '#dcfce7' : '#fee2e2';
  const borderColor = isSuccess ? '#86efac' : '#fca5a5';

  return (
    <div style={{
      background: '#fff',
      borderRadius: '0 0 8px 8px',
      padding: '12px',
      border: `2px solid ${borderColor}`,
      borderTop: 'none',
      marginTop: '-2px',
      position: 'relative',
      zIndex: 0
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: '#888',
          padding: '4px'
        }}
      >
        <CloseIcon />
      </button>

      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        background: statusBg,
        borderRadius: '100px',
        marginBottom: '10px'
      }}>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: statusColor
        }} />
        <span style={{
          fontSize: '11px',
          fontWeight: 600,
          color: statusColor
        }}>
          {isSuccess ? 'Зелёная зона' : 'Красная зона'}
        </span>
      </div>

      <div style={{
        fontSize: '12px',
        color: '#444',
        lineHeight: 1.6
      }}>
        {recommendation}
      </div>
    </div>
  );
}

function DesktopDetailPanel({ block, onClose }) {
  if (!block) return null;

  const isSuccess = block.status === 'success';
  const recommendation = isSuccess ? block.yes_rec : block.no_rec;
  const statusColor = isSuccess ? '#22c55e' : '#ef4444';
  const statusBg = isSuccess ? '#dcfce7' : '#fee2e2';

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '-8px',
      marginBottom: '16px',
      border: '1px solid #e5e5e5',
      position: 'relative',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: '#f5f5f5',
          border: 'none',
          borderRadius: '50%',
          width: '28px',
          height: '28px',
          cursor: 'pointer',
          color: '#666',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <CloseIcon />
      </button>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '12px',
        flexWrap: 'wrap'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: 700,
          color: '#333',
          margin: 0
        }}>
          {block.title}
        </h3>
        <span style={{
          padding: '4px 12px',
          background: statusBg,
          color: statusColor,
          borderRadius: '100px',
          fontSize: '11px',
          fontWeight: 600
        }}>
          {isSuccess ? 'Зелёная зона' : 'Красная зона'}
        </span>
      </div>

      <div style={{
        fontSize: '14px',
        color: '#444',
        lineHeight: 1.6,
        padding: '16px',
        background: statusBg,
        borderRadius: '8px',
        border: `1px solid ${isSuccess ? '#bbf7d0' : '#fecaca'}`
      }}>
        {recommendation}
      </div>
    </div>
  );
}

function LevelBadge({ level, variant = 'default', tooltipText }) {
  const [showTooltip, setShowTooltip] = useState(false);
  
  const colors = {
    'default': { bg: '#4a5568', text: '#fff' },
    'start': { bg: '#68D391', text: '#22543d' }
  };
  const color = colors[variant];
  
  return (
    <div 
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => tooltipText && setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 14px',
        background: color.bg,
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 600,
        color: color.text,
        cursor: tooltipText ? 'help' : 'default',
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
      }}>
        {variant !== 'start' && <LockIcon size={16} />}
        Уровень {level}
      </div>
      
      {showTooltip && tooltipText && (
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          marginBottom: '10px',
          padding: '12px 16px',
          background: '#1a202c',
          color: '#fff',
          borderRadius: '8px',
          fontSize: '12px',
          lineHeight: 1.5,
          width: '280px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          zIndex: 100,
          textAlign: 'left'
        }}>
          {tooltipText}
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderTop: '8px solid #1a202c'
          }} />
        </div>
      )}
    </div>
  );
}

function TrophyWithTooltip({ tooltipText }) {
  const [showTooltip, setShowTooltip] = useState(false);
  
  return (
    <div 
      style={{ position: 'relative', display: 'inline-block', cursor: 'help' }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <TrophyIcon size={48} />
      
      {showTooltip && tooltipText && (
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          marginBottom: '10px',
          padding: '12px 16px',
          background: '#1a202c',
          color: '#fff',
          borderRadius: '8px',
          fontSize: '12px',
          lineHeight: 1.5,
          width: '280px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          zIndex: 100,
          textAlign: 'left'
        }}>
          {tooltipText}
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderTop: '8px solid #1a202c'
          }} />
        </div>
      )}
    </div>
  );
}

// НОВАЯ ПЛАШКА СТАТИСТИКИ
function SectionStats({ blocks, sectionName }) {
  const totalGreen = blocks.filter(b => b.status === 'success').length;
  const totalRed = blocks.filter(b => b.status === 'error').length;
  const total = blocks.length;
  const percent = Math.round((totalGreen / total) * 100);
  const entrepreneursPercent = getEntrepreneursPercent(percent);
  const currentLevel = getCurrentLevel(blocks);

  return (
    <div style={{
      background: 'rgba(255,255,255,0.15)',
      borderRadius: '8px',
      padding: '12px 16px',
      marginBottom: '16px',
      backdropFilter: 'blur(4px)'
    }}>
      {/* Строка 1: Раздел работает на N% из 100 + детализация */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '6px'
      }}>
        <div style={{
          fontSize: '14px',
          color: '#fff',
          fontWeight: 600
        }}>
          Раздел работает на {percent}% из 100
        </div>
        <div style={{
          fontSize: '11px',
          color: 'rgba(255,255,255,0.8)'
        }}>
          <span style={{ color: '#bbf7d0', fontWeight: 600 }}>{totalGreen}</span>
          <span> / </span>
          <span style={{ color: '#fecaca', fontWeight: 600 }}>{totalRed}</span>
          <span> из {total}</span>
        </div>
      </div>
      
      {/* Строка 2: Текущий уровень */}
      <div style={{
        fontSize: '12px',
        color: 'rgba(255,255,255,0.9)',
        marginBottom: '4px'
      }}>
        Текущий уровень {currentLevel}
      </div>
      
      {/* Строка 3: Такой результат у N% предпринимателей */}
      <div style={{
        fontSize: '11px',
        color: 'rgba(255,255,255,0.8)'
      }}>
        Такой результат у <strong>{entrepreneursPercent}%</strong> предпринимателей России
      </div>
    </div>
  );
}

// ============================================
// ДОРОЖКИ СЕКЦИЙ
// ============================================

function SectionTrackHorizontal({ section, blocks, selectedBlock, onSelectBlock, sectionKey, onDeselectBlock }) {
  const colors = sectionColors[sectionKey];
  
  const blocksByLevel = {};
  blocks.forEach(block => {
    if (!blocksByLevel[block.level]) {
      blocksByLevel[block.level] = [];
    }
    blocksByLevel[block.level].push(block);
  });
  
  const levels = Object.keys(blocksByLevel).map(Number).sort((a, b) => a - b);
  const selectedInSection = selectedBlock && blocks.find(b => b.id === selectedBlock.id);
  
  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{
        background: `linear-gradient(135deg, ${colors.bg} 0%, ${colors.light} 100%)`,
        borderRadius: selectedInSection ? '16px 16px 0 0' : '16px',
        padding: '24px 32px 36px',
        position: 'relative',
        overflow: 'visible'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <SectionStats blocks={blocks} sectionName={section} />
          <h3 style={{
            color: 'rgba(255,255,255,0.95)',
            fontSize: '14px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '2px',
            textShadow: '0 1px 2px rgba(0,0,0,0.15)',
            margin: 0
          }}>
            {section}
          </h3>
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '100px',
            right: '80px',
            height: '4px',
            background: 'rgba(255,255,255,0.5)',
            borderRadius: '2px',
            zIndex: 0
          }} />
          
          {levels.map((level, levelIndex) => {
            const levelUnlocked = isLevelUnlocked(level, blocks);
            const tooltipText = generateLevelTooltip(level, blocks, section);
            
            return (
              <React.Fragment key={level}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  minWidth: '200px',
                  flex: '1',
                  paddingBottom: '44px',
                  position: 'relative'
                }}>
                  {blocksByLevel[level].map(block => (
                    <ResultBlock
                      key={block.id}
                      block={block}
                      isSelected={selectedBlock?.id === block.id}
                      onClick={() => {
                        if (selectedBlock?.id === block.id) {
                          onDeselectBlock();
                        } else {
                          onSelectBlock(block);
                        }
                      }}
                      isExpanded={false}
                    />
                  ))}
                  
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: '50%',
                    transform: 'translateX(-50%)'
                  }}>
                    <LevelBadge 
                      level={level} 
                      variant={levelUnlocked ? 'start' : 'default'}
                      tooltipText={tooltipText}
                    />
                  </div>
                </div>
                
                {levelIndex < levels.length - 1 && (
                  <div style={{ width: '24px', flexShrink: 0 }} />
                )}
              </React.Fragment>
            );
          })}
          
          <div style={{
            paddingBottom: '20px',
            paddingLeft: '24px',
            display: 'flex',
            alignItems: 'flex-end'
          }}>
            <TrophyWithTooltip tooltipText={generateTrophyTooltip(blocks, section)} />
          </div>
        </div>
      </div>
      
      {selectedInSection && (
        <DesktopDetailPanel 
          block={selectedInSection} 
          onClose={onDeselectBlock} 
        />
      )}
    </div>
  );
}

function SectionTrackVertical({ section, blocks, selectedBlock, onSelectBlock, sectionKey, onDeselectBlock }) {
  const colors = sectionColors[sectionKey];
  
  const blocksByLevel = {};
  blocks.forEach(block => {
    if (!blocksByLevel[block.level]) {
      blocksByLevel[block.level] = [];
    }
    blocksByLevel[block.level].push(block);
  });
  
  const levels = Object.keys(blocksByLevel).map(Number).sort((a, b) => a - b);

  return (
    <div style={{
      background: `linear-gradient(135deg, ${colors.bg} 0%, ${colors.light} 100%)`,
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '16px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '16px'
      }}>
        <SectionStats blocks={blocks} sectionName={section} />
        <h3 style={{
          color: 'rgba(255,255,255,0.95)',
          fontSize: '12px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          margin: 0
        }}>
          {section}
        </h3>
      </div>

      {levels.map((level, levelIndex) => {
        const levelUnlocked = isLevelUnlocked(level, blocks);
        const tooltipText = generateLevelTooltip(level, blocks, section);
        
        return (
          <div key={level} style={{ marginBottom: levelIndex < levels.length - 1 ? '16px' : '0' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <LevelBadge 
                level={level} 
                variant={levelUnlocked ? 'start' : 'default'}
                tooltipText={tooltipText}
              />
            </div>
            
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              {blocksByLevel[level].map(block => {
                const isExpanded = selectedBlock?.id === block.id;
                return (
                  <div key={block.id}>
                    <ResultBlock
                      block={block}
                      isSelected={isExpanded}
                      onClick={() => {
                        if (selectedBlock?.id === block.id) {
                          onDeselectBlock();
                        } else {
                          onSelectBlock(block);
                        }
                      }}
                      isExpanded={isExpanded}
                    />
                    {isExpanded && (
                      <BlockDetail block={block} onClose={onDeselectBlock} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: '16px'
      }}>
        <TrophyWithTooltip tooltipText={generateTrophyTooltip(blocks, section)} />
      </div>
    </div>
  );
}

// ============================================
// ПРИОРИТЕТНЫЕ ЗАДАЧИ
// ============================================

function PriorityTasks({ results }) {
  const allRedBlocks = [];
  ['Стратегия', 'Лидген', 'Продажи'].forEach(section => {
    const sectionData = results.sections[section];
    sectionData.blocks
      .filter(b => b.status === 'error')
      .forEach(b => {
        allRedBlocks.push({
          ...b,
          sectionName: section
        });
      });
  });

  // Сортируем по уровню (сначала низкие уровни)
  allRedBlocks.sort((a, b) => a.level - b.level);

  if (allRedBlocks.length === 0) {
    return (
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏆</div>
        <div style={{ fontSize: '18px', fontWeight: 600, color: '#166534', marginBottom: '8px' }}>
          Отличный результат!
        </div>
        <div style={{ fontSize: '14px', color: '#666' }}>
          Все блоки в зелёной зоне. Ваш маркетинг работает системно.
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      padding: '24px',
      marginBottom: '24px'
    }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: 700,
        color: '#333',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <span style={{ color: '#ef4444' }}>●</span>
        Приоритетные шаги ({allRedBlocks.length})
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {allRedBlocks.map((block, idx) => (
          <div key={block.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: '#fafafa',
            borderRadius: '8px',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: '#fee2e2',
              color: '#ef4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: 700,
              flexShrink: 0
            }}>
              {idx + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>
                {block.title}
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>
                {block.sectionName} · Уровень {block.level}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// ЭКРАН БОНУСОВ
// ============================================

function BonusSection() {
  const [name, setName] = useState('');
  const [telegram, setTelegram] = useState('');

  const handleSubmit = () => {
    // TODO: отправка данных
    alert('Бонусы отправлены в Telegram!');
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      borderRadius: '16px',
      padding: '32px 24px',
      marginBottom: '24px',
      color: '#fff'
    }}>
      <h2 style={{
        fontSize: '24px',
        fontWeight: 700,
        marginBottom: '24px',
        textAlign: 'center',
        lineHeight: 1.3
      }}>
        Забирайте бонусы бесплатно, два клика и они у вас в телеграм
      </h2>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {/* Бонус 1 */}
        <div style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            flexShrink: 0
          }}>
            📋
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>
              Схема в Миро "Система маркетинга на 120М"
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
              Полная карта маркетинговой системы
            </div>
          </div>
        </div>

        {/* Бонус 2 */}
        <div style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            flexShrink: 0
          }}>
            🎙️
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>
              Голосовые рекомендации от Алексея по результатам теста
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
              Персональный разбор ваших результатов
            </div>
          </div>
        </div>

        {/* Бонус 3 */}
        <div style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            flexShrink: 0
          }}>
            🎬
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>
              Закрытый видео-урок "Основы маркетинга для микробизнеса, что скрывают маркетологи"
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
              Эксклюзивный контент
            </div>
          </div>
        </div>
      </div>

      {/* Форма */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Имя"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            padding: '14px 18px',
            fontSize: '15px',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '10px',
            color: '#fff',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />
        <input
          type="text"
          placeholder="Никнейм телеграм"
          value={telegram}
          onChange={(e) => setTelegram(e.target.value)}
          style={{
            padding: '14px 18px',
            fontSize: '15px',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '10px',
            color: '#fff',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />
        <button
          onClick={handleSubmit}
          style={{
            padding: '16px',
            fontSize: '16px',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            marginTop: '8px'
          }}
        >
          Забрать бонусы
        </button>
      </div>
    </div>
  );
}

// ============================================
// ЭКРАН ПЛАТНОГО АУДИТА
// ============================================

function PaidAuditSection() {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
      borderRadius: '16px',
      padding: '32px 24px',
      marginBottom: '24px',
      textAlign: 'center'
    }}>
      <h2 style={{
        fontSize: '22px',
        fontWeight: 700,
        color: '#92400e',
        marginBottom: '16px',
        lineHeight: 1.3
      }}>
        Пройдите живой аудит с создателем метода ЗМС Алексеем Добрусиным
      </h2>

      <p style={{
        fontSize: '15px',
        color: '#78350f',
        marginBottom: '20px',
        lineHeight: 1.5
      }}>
        Для вас действует скидка, цена аудита <strong>2999₽</strong> вместо <span style={{ textDecoration: 'line-through' }}>7000₽</span>
      </p>

      <p style={{
        fontSize: '13px',
        color: '#92400e',
        marginBottom: '24px',
        fontStyle: 'italic'
      }}>
        После закрытия страницы предложение перестанет действовать
      </p>

      <button
        onClick={() => alert('Переход к оплате')}
        style={{
          padding: '18px 40px',
          fontSize: '16px',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          boxShadow: '0 4px 20px rgba(245, 158, 11, 0.4)'
        }}
      >
        Ухватить возможность
      </button>
    </div>
  );
}

// ============================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================

export function ResultsScreen({ results, onRestart }) {
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 900);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleDeselectBlock = () => setSelectedBlock(null);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5'
    }}>
      {/* Заголовок без кнопки "Пройти заново" */}
      <header style={{
        padding: '20px 24px',
        background: '#fff',
        borderBottom: '1px solid #e5e5e5'
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '11px',
          color: '#888',
          letterSpacing: '1px',
          marginBottom: '4px'
        }}>
          ВАШИ РЕЗУЛЬТАТЫ
        </div>
        <h1 style={{
          fontSize: '20px',
          fontWeight: 700,
          color: '#333',
          margin: 0
        }}>
          Краш-тест маркетинга · Method ZMS
        </h1>
      </header>

      <main style={{
        padding: isMobile ? '16px' : '24px',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Подсказка */}
        <div style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '18px 22px',
          marginBottom: '20px',
          border: '1px solid #e5e5e5',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '14px'
        }}>
          <div style={{
            fontSize: '24px',
            lineHeight: 1
          }}>
            ❗
          </div>
          <p style={{
            fontSize: '16px',
            color: '#444',
            margin: 0,
            lineHeight: 1.5
          }}>
            Ваши результаты ниже. Нажимайте на зеленые и красные блоки, чтобы увидеть персональные рекомендации. Ниже будет перечислен список приоритетных шагов.
          </p>
        </div>

        {/* Секции */}
        {['Стратегия', 'Лидген', 'Продажи'].map(section => (
          isMobile ? (
            <SectionTrackVertical
              key={section}
              section={section === 'Стратегия' ? 'СТРАТЕГИЧЕСКИЙ МАРКЕТИНГ' : 
                       section === 'Лидген' ? 'ГЕНЕРАЦИЯ ЛИДОВ' : 'ПРОДАЖИ'}
              sectionKey={section}
              blocks={results.sections[section].blocks}
              selectedBlock={selectedBlock}
              onSelectBlock={setSelectedBlock}
              onDeselectBlock={handleDeselectBlock}
            />
          ) : (
            <SectionTrackHorizontal
              key={section}
              section={section === 'Стратегия' ? 'СТРАТЕГИЧЕСКИЙ МАРКЕТИНГ' : 
                       section === 'Лидген' ? 'ГЕНЕРАЦИЯ ЛИДОВ' : 'ПРОДАЖИ'}
              sectionKey={section}
              blocks={results.sections[section].blocks}
              selectedBlock={selectedBlock}
              onSelectBlock={setSelectedBlock}
              onDeselectBlock={handleDeselectBlock}
            />
          )
        ))}

        {/* Приоритетные шаги */}
        <PriorityTasks results={results} />

        {/* Экран бонусов */}
        <BonusSection />

        {/* Экран платного аудита */}
        <PaidAuditSection />
      </main>
    </div>
  );
}
