import {
  AlertCircle as AlertCircleIcon,
  AlertTriangle as AlertTriangleIcon,
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  ArrowRightLeft as ArrowRightLeftIcon,
  ArrowUpDown as ArrowUpDownIcon,
  Award as AwardIcon,
  BadgeCheck as BadgeCheckIcon,
  BarChart3 as BarChart3Icon,
  Bell as BellIcon,
  BookOpen as BookOpenIcon,
  Calculator as CalculatorIcon,
  Camera as CameraIcon,
  Check as CheckIcon,
  CheckCircle2 as CheckCircle2Icon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  ClipboardList as ClipboardListIcon,
  Clock as ClockIcon,
  Code2 as Code2Icon,
  ContactRound as ContactRoundIcon,
  Contrast as ContrastIcon,
  Cpu as CpuIcon,
  Crop as CropIcon,
  Download as DownloadIcon,
  Eraser as EraserIcon,
  ExternalLink as ExternalLinkIcon,
  FileArchive as FileArchiveIcon,
  FileCheck2 as FileCheck2Icon,
  FileDown as FileDownIcon,
  FileImage as FileImageIcon,
  FileMinus as FileMinusIcon,
  FileOutput as FileOutputIcon,
  FilePlus2 as FilePlus2Icon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon,
  Files as FilesIcon,
  FlipHorizontal as FlipHorizontalIcon,
  FlipHorizontal2 as FlipHorizontal2Icon,
  FlipVertical as FlipVerticalIcon,
  FolderTree as FolderTreeIcon,
  Gauge as GaugeIcon,
  Globe as GlobeIcon,
  GraduationCap as GraduationCapIcon,
  Hash as HashIcon,
  Home as HomeIcon,
  Image as ImageIcon,
  ImageDown as ImageDownIcon,
  Images as ImagesIcon,
  Info as InfoIcon,
  Layers as LayersIcon,
  Pipette as PipetteIcon,
  LayoutDashboard as LayoutDashboardIcon,
  LifeBuoy as LifeBuoyIcon,
  ListOrdered as ListOrderedIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  LogOut as LogOutIcon,
  Mail as MailIcon,
  Megaphone as MegaphoneIcon,
  Menu as MenuIcon,
  Merge as MergeIcon,
  MessageSquare as MessageSquareIcon,
  Minimize2 as Minimize2Icon,
  Monitor as MonitorIcon,
  Moon as MoonIcon,
  PenLine as PenLineIcon,
  PenTool as PenToolIcon,
  RefreshCw as RefreshCwIcon,
  RotateCcw as RotateCcwIcon,
  RotateCw as RotateCwIcon,
  Ruler as RulerIcon,
  ScanLine as ScanLineIcon,
  Scissors as ScissorsIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Share2 as Share2Icon,
  ShieldCheck as ShieldCheckIcon,
  ShieldOff as ShieldOffIcon,
  Sliders as SlidersIcon,
  SlidersHorizontal as SlidersHorizontalIcon,
  Sparkles as SparklesIcon,
  Stamp as StampIcon,
  Sun as SunIcon,
  Train as TrainIcon,
  Unlock as UnlockIcon,
  Upload as UploadIcon,
  UploadCloud as UploadCloudIcon,
  UserSquare2 as UserSquare2Icon,
  Wrench as WrenchIcon,
  X as XIcon,
  ZoomIn as ZoomInIcon,
} from 'lucide-react';

// Keep the existing semantic names for content records and legacy imports.
function accessibleIcon(Component) {
  return function Icon({ title, ...props }) {
    return <Component role={title ? 'img' : undefined} aria-label={title}
      aria-hidden={title ? false : true} {...props} />;
  };
}

export const AlertCircle = accessibleIcon(AlertCircleIcon);
export const AlertTriangle = accessibleIcon(AlertTriangleIcon);
export const ArrowLeft = accessibleIcon(ArrowLeftIcon);
export const ArrowRight = accessibleIcon(ArrowRightIcon);
export const ArrowRightLeft = accessibleIcon(ArrowRightLeftIcon);
export const ArrowUpDown = accessibleIcon(ArrowUpDownIcon);
export const Award = accessibleIcon(AwardIcon);
export const BadgeCheck = accessibleIcon(BadgeCheckIcon);
export const BarChart3 = accessibleIcon(BarChart3Icon);
export const Bell = accessibleIcon(BellIcon);
export const BookOpen = accessibleIcon(BookOpenIcon);
export const Calculator = accessibleIcon(CalculatorIcon);
export const Camera = accessibleIcon(CameraIcon);
export const Check = accessibleIcon(CheckIcon);
export const CheckCircle2 = accessibleIcon(CheckCircle2Icon);
export const ChevronDown = accessibleIcon(ChevronDownIcon);
export const ChevronRight = accessibleIcon(ChevronRightIcon);
export const ClipboardList = accessibleIcon(ClipboardListIcon);
export const Clock = accessibleIcon(ClockIcon);
export const Code2 = accessibleIcon(Code2Icon);
export const ContactRound = accessibleIcon(ContactRoundIcon);
export const Contrast = accessibleIcon(ContrastIcon);
export const Cpu = accessibleIcon(CpuIcon);
export const Crop = accessibleIcon(CropIcon);
export const Download = accessibleIcon(DownloadIcon);
export const Eraser = accessibleIcon(EraserIcon);
export const ExternalLink = accessibleIcon(ExternalLinkIcon);
export const FileArchive = accessibleIcon(FileArchiveIcon);
export const FileCheck2 = accessibleIcon(FileCheck2Icon);
export const FileDown = accessibleIcon(FileDownIcon);
export const FileImage = accessibleIcon(FileImageIcon);
export const FileMinus = accessibleIcon(FileMinusIcon);
export const FileOutput = accessibleIcon(FileOutputIcon);
export const FilePlus2 = accessibleIcon(FilePlus2Icon);
export const FileSearch = accessibleIcon(FileSearchIcon);
export const FileText = accessibleIcon(FileTextIcon);
export const Files = accessibleIcon(FilesIcon);
export const FlipHorizontal = accessibleIcon(FlipHorizontalIcon);
export const FlipHorizontal2 = accessibleIcon(FlipHorizontal2Icon);
export const FlipVertical = accessibleIcon(FlipVerticalIcon);
export const FolderTree = accessibleIcon(FolderTreeIcon);
export const Gauge = accessibleIcon(GaugeIcon);
export const Globe = accessibleIcon(GlobeIcon);
export const GraduationCap = accessibleIcon(GraduationCapIcon);
export const Hash = accessibleIcon(HashIcon);
export const Home = accessibleIcon(HomeIcon);
export const Image = accessibleIcon(ImageIcon);
export const ImageDown = accessibleIcon(ImageDownIcon);
export const Images = accessibleIcon(ImagesIcon);
export const Info = accessibleIcon(InfoIcon);
export const Layers = accessibleIcon(LayersIcon);
export const Pipette = accessibleIcon(PipetteIcon);
export const LayoutDashboard = accessibleIcon(LayoutDashboardIcon);
export const LifeBuoy = accessibleIcon(LifeBuoyIcon);
export const ListOrdered = accessibleIcon(ListOrderedIcon);
export const Lock = accessibleIcon(LockIcon);
export const LockOpen = accessibleIcon(LockOpenIcon);
export const LogOut = accessibleIcon(LogOutIcon);
export const Mail = accessibleIcon(MailIcon);
export const Megaphone = accessibleIcon(MegaphoneIcon);
export const Menu = accessibleIcon(MenuIcon);
export const Merge = accessibleIcon(MergeIcon);
export const MessageSquare = accessibleIcon(MessageSquareIcon);
export const Minimize2 = accessibleIcon(Minimize2Icon);
export const Monitor = accessibleIcon(MonitorIcon);
export const Moon = accessibleIcon(MoonIcon);
export const PenLine = accessibleIcon(PenLineIcon);
export const PenTool = accessibleIcon(PenToolIcon);
export const RefreshCw = accessibleIcon(RefreshCwIcon);
export const RotateCcw = accessibleIcon(RotateCcwIcon);
export const RotateCw = accessibleIcon(RotateCwIcon);
export const Ruler = accessibleIcon(RulerIcon);
export const ScanLine = accessibleIcon(ScanLineIcon);
export const Scissors = accessibleIcon(ScissorsIcon);
export const Search = accessibleIcon(SearchIcon);
export const Settings = accessibleIcon(SettingsIcon);
export const Share2 = accessibleIcon(Share2Icon);
export const ShieldCheck = accessibleIcon(ShieldCheckIcon);
export const ShieldOff = accessibleIcon(ShieldOffIcon);
export const Sliders = accessibleIcon(SlidersIcon);
export const SlidersHorizontal = accessibleIcon(SlidersHorizontalIcon);
export const Sparkles = accessibleIcon(SparklesIcon);
export const Stamp = accessibleIcon(StampIcon);
export const Sun = accessibleIcon(SunIcon);
export const Train = accessibleIcon(TrainIcon);
export const Unlock = accessibleIcon(UnlockIcon);
export const Upload = accessibleIcon(UploadIcon);
export const UploadCloud = accessibleIcon(UploadCloudIcon);
export const UserSquare2 = accessibleIcon(UserSquare2Icon);
export const Wrench = accessibleIcon(WrenchIcon);
export const X = accessibleIcon(XIcon);
export const ZoomIn = accessibleIcon(ZoomInIcon);
