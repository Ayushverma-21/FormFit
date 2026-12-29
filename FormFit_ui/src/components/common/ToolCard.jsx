import {availability} from '../../studio/scanner/device'
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  ArrowRightLeft, ArrowUpDown, Award, Calculator, Camera, Code2,
  ContactRound, Contrast, Crop, Eraser, FileDown, FileImage,
  FileMinus, FileOutput, FilePlus2, FileSearch, FileText, Files,
  FlipHorizontal, FlipHorizontal2, Gauge, GraduationCap, Hash, Image,
  ImageDown, Info, Layers, LayoutDashboard, ListOrdered, Lock,
  LockOpen, Merge, MessageSquare, Minimize2, PenLine, PenTool,
  Pipette, RefreshCw, RotateCw, Ruler, ScanLine, Scissors,
  Share2, ShieldCheck, ShieldOff, SlidersHorizontal, Stamp, Train,
  UserSquare2, Wrench, ZoomIn,
} from 'lucide-react';

const toolIcons = {
  ArrowRightLeft, ArrowUpDown, Award, Calculator, Camera, Code2,
  ContactRound, Contrast, Crop, Eraser, FileDown, FileImage,
  FileMinus, FileOutput, FilePlus2, FileSearch, FileText, Files,
  FlipHorizontal, FlipHorizontal2, Gauge, GraduationCap, Hash, Image,
  ImageDown, Info, Layers, LayoutDashboard, ListOrdered, Lock,
  LockOpen, Merge, MessageSquare, Minimize2, PenLine, PenTool,
  Pipette, RefreshCw, RotateCw, Ruler, ScanLine, Scissors,
  Share2, ShieldCheck, ShieldOff, SlidersHorizontal, Stamp, Train,
  UserSquare2, Wrench, ZoomIn,
};

function toneFor(tool) {
  if (tool.category === 'exam') return 'lavender';
  if (tool.category === 'pdf') return 'pink';
  if (tool.size || /compress/.test(tool.slug)) return 'mint';
  if (/converter|-to-/.test(tool.slug)) return 'peach';
  return 'ice';
}

export default memo(function ToolCard({ tool }) {
  const { t } = useTranslation('foundation');
  const Icon = toolIcons[tool.icon] || Wrench;
  const title = tool.size ? t('sizeToolTitle', { size: tool.size }) : (tool.route ? t(tool.slug + '.0') : tool.name ?? t(tool.slug + '.0'));
  const description = tool.size ? t('sizeToolDescription', { size: tool.size }) : tool.shortDesc ?? t(tool.slug + '.1');
  const soon = tool.status === 'coming-soon';
  const action = availability(tool,t)||t(soon ? 'soon' : 'useTool');

  return (
    <Link to={tool.route ?? tool.path ?? '/' + tool.slug} className="ff-listing p-5" aria-label={title + ' — ' + action}>
      <div className="mb-4 flex items-start justify-between">
        <span className="ff-tool-icon" data-tone={toneFor(tool)}>
          <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <ArrowUpRight className="ff-card-arrow" size={18} aria-hidden="true" />
      </div>
      <h3 className="text-[17px] font-bold leading-6 tracking-tight">{title}</h3>
      <p className="ff-summary mb-4 mt-2 text-sm leading-[1.6]">{soon ? description.replace(/^(?:Coming Soon\.|जल्द आ रहा है।)\s*/, '') : description}</p>
      <span className={`${soon ? 'ff-summary' : 'ff-action'} mt-auto text-sm font-semibold`}>{action}</span>
    </Link>
  );
});
