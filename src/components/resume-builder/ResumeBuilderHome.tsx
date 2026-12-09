'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MdOutlineEditNote, MdOutlineHistory } from 'react-icons/md';

// PROVIDERS
import { LayoutProvider, useLayout } from './context/LayoutContext';
import { HistoryProvider } from './context/HistoryContext';
import { AISuggestionUsageProvider } from './context/AISuggestionUsageContext';

// COMPONENTS
import { ResumeThemeProvider } from './context/ResumeThemeContext';
import { Resume } from './components/resume-preview/Resume';
import { DownloadButton } from './DownloadButton';
import { EditPanel } from './components/edit-panel/EditPanel';
import { HistoryPanel } from './components/history/HistoryPanel';

// This Component is an HOC for ResumeBuilder so that the later can access LayoutContext.
export const ResumeBuilderHome = () => {
  return (
    <ResumeThemeProvider>
      <LayoutProvider>
        <HistoryProvider>
          <AISuggestionUsageProvider>
            <ResumeBuilder />
          </AISuggestionUsageProvider>
        </HistoryProvider>
      </LayoutProvider>
    </ResumeThemeProvider>
  );
};


const A4_WIDTH = 595;

/** Scales the A4 preview down to fit narrow (phone) screens. */
const ScaledPreview: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [innerHeight, setInnerHeight] = useState(0);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const update = () => {
      setScale(Math.min(1, (outer.clientWidth - 8) / A4_WIDTH));
      setInnerHeight(inner.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="flex w-full justify-center">
      <div
        style={{
          width: A4_WIDTH * scale,
          height: innerHeight ? innerHeight * scale : undefined,
        }}
      >
        <div
          ref={innerRef}
          style={{
            width: A4_WIDTH,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const SidePanelButton: React.FC<{
  isActive: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ isActive, icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex w-full flex-col items-center gap-1.5 rounded-lg px-2 py-3 text-xs font-medium transition ${
      isActive
        ? 'glass-btn'
        : 'text-gray-600 hover:bg-white/60 hover:text-indigo-600'
    }`}
  >
    <span className="flex h-8 w-8 items-center justify-center rounded-full text-lg">
      {icon}
    </span>
    <span className="text-center leading-tight">{label}</span>
  </button>
);

export const ResumeBuilder: React.FC = () => {
  const { displayMode, showEditPanel, showHistoryPanel, collapsePanel } =
    useLayout();

  const panelWidthClassName = useMemo(() => {
    switch (displayMode) {
      case 'edit':
      case 'history':
        return 'md:w-[520px]';
      default:
        return 'md:w-[80px]';
    }
  }, [displayMode]);

  const isEditOpen = displayMode === 'edit';
  const isHistoryOpen = displayMode === 'history';

  const handleEditPanelClick = () => {
    if (isEditOpen) {
      collapsePanel();
    } else {
      showEditPanel();
    }
  };

  const handleHistoryClick = () => {
    if (isHistoryOpen) {
      collapsePanel();
    } else {
      showHistoryPanel();
    }
  };

  const isOpen = isEditOpen || isHistoryOpen;

  return (
    <>
      <div className="flex w-full flex-col md:h-screen md:flex-row">
        {/* Side panel: bottom bar + full sheet on phones, left column on desktop */}
        <aside
          className={`${panelWidthClassName} fixed inset-x-0 bottom-0 z-30 flex flex-col-reverse transition-all duration-300 ease-in-out glass-strong border-t border-white/60 md:static md:inset-auto md:z-auto md:flex-row md:border-r md:border-t-0 ${
            isOpen ? 'top-[64px]' : ''
          }`}
        >
          <div className="flex flex-row justify-around gap-2 px-2 py-2 md:w-[100px] md:flex-col md:justify-start md:px-0 md:py-5">
            <SidePanelButton
              isActive={isEditOpen}
              icon={<MdOutlineEditNote />}
              label="Edit"
              onClick={handleEditPanelClick}
            />
            <SidePanelButton
              isActive={isHistoryOpen}
              icon={<MdOutlineHistory />}
              label="History"
              onClick={handleHistoryClick}
            />
          </div>
          <div
            className={`min-h-0 flex-1 overflow-hidden ${isOpen ? '' : 'hidden md:block'}`}
          >
            <div className="h-full w-full">
              {isEditOpen ? <EditPanel /> : null}
              {isHistoryOpen ? <HistoryPanel /> : null}
            </div>
          </div>
        </aside>

        {/* Resume preview */}
        <div className="flex flex-1 items-start justify-center overflow-auto px-1 py-2 pb-24 scrollbar-hide transition-all duration-300 md:min-h-screen md:pb-2">
          <ScaledPreview>
            <Resume />
          </ScaledPreview>
        </div>
      </div>
      <DownloadButton />
    </>
  );
};
