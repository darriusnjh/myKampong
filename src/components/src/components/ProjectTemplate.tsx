import React from 'react';
import { ProjectTemplate as ProjectTemplateType } from '../types';

interface ProjectTemplateProps {
  template: ProjectTemplateType;
  onDragStart: (template: ProjectTemplateType) => void;
}

export const ProjectTemplate: React.FC<ProjectTemplateProps> = ({ template, onDragStart }) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', template.id);
    onDragStart(template);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="draggable-project bg-white border-4 border-black p-4 cursor-grab active:cursor-grabbing transition-transform hover:scale-105"
      style={{ 
        boxShadow: '6px 6px 0 black',
        backgroundColor: template.color
      }}
    >
      <div className="text-4xl mb-2 text-center">{template.icon}</div>
      <h4 className="font-bold text-sm uppercase text-center">{template.name}</h4>
      <p className="text-xs text-center mt-1 font-bold border-t-2 border-black pt-2">
        {template.category}
      </p>
    </div>
  );
};
