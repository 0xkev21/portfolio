import type { MDXComponents } from 'next-mdx-remote-client/rsc';
import AudioVisualizerDemo from './AudioVisualizerDemo';
import BeforeAfterCode from './BeforeAfterCode';
import DatabaseSchemaViewer from './DatabaseSchemaViewer';
import ApiRequestVisualizer from './ApiRequestVisualizer';
import ArchitectureDiagram from './ArchitectureDiagram';
import CodeBlock from './CodeBlock';
import PerformanceMetrics from './PerformanceMetrics';
import InteractiveColorPalette from './InteractiveColorPalette';

export const mdxComponents: MDXComponents = {
  AudioVisualizerDemo,
  BeforeAfterCode,
  DatabaseSchemaViewer,
  ApiRequestVisualizer,
  ArchitectureDiagram,
  CodeBlock,
  PerformanceMetrics,
  InteractiveColorPalette,
};
